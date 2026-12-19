import "dotenv/config";
import fs from "fs";
import { triageFailure } from "./triage";

async function main() {
  const failureFile = process.argv[2];
  if (!failureFile) {
    console.log("Usage: npx tsx src/triageCli.ts <path-to-failure-file>");
    process.exit(1);
  }
  const failureText = fs.readFileSync(failureFile, "utf-8");
  console.log("Triaging failure...");
  const result = await triageFailure(failureText);
  console.log(result);
}
main();