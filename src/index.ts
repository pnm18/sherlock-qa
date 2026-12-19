import "dotenv/config";
import fs from "fs";
import { readTestFiles } from "./readProject";
import { reviewCode } from "./reviewer";

async function main() {
  const projectPath = process.argv[2];
  if (!projectPath) {
    console.log("Usage: npx tsx src/index.ts <path-to-project>");
    process.exit(1);
  }
  const files = readTestFiles(projectPath);
  console.log(`Reading ${files.length} files...`);
  const report = await reviewCode(files);
  fs.writeFileSync("report.md", report);
  console.log("Report saved to report.md");
}
main();