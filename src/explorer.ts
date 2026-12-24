import { chromium } from "playwright";
import "dotenv/config";
import { reviewFindings } from "./explorerReview";
import { writeFileSync } from "fs";


async function main(){
    const url = process.argv[2]  ?? "https://www.saucedemo.com";
    const browser = await chromium.launch({ headless : false});
    const page = await browser.newPage();
    const failedRequests: string[]= [];

    page.on("response", (response) => {
        if(response.status() >= 400){
            failedRequests.push(`${response.status()} ${response.url()}`);
    } 
    });

    await  page.goto(url);
    await page.getByPlaceholder("Username").fill("problem_user");
    await page.getByPlaceholder("Password").fill("secret_sauce");
    await page.getByRole("button" , { name : "Login"}).click();
    await page.waitForURL("**/inventory.html");
    const sources = await page.locator("img.inventory_item_img").evaluateAll((images) => images.map((img) => img.getAttribute('src')));
    console.log(sources);

    const findings = `Page: inventory, user: problem_user.\nProduct image sources:\n${sources.join("\n")}\nFailed requests:\n${failedRequests.join("\n")}`;
    const review = await reviewFindings(findings);
    console.log(review);
    writeFileSync("explorer-report.md", review);

    await browser.close();
    
}


main();

