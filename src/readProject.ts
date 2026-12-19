import fs from "fs";
import path from "path";

export function readTestFiles(projectPath: string) {
  const results: { file: string; content: string }[] = [];

  function walk(dir: string) {
    for (const name of fs.readdirSync(dir)) {
      if (["node_modules", ".git", "playwright-report", "test-results"].includes(name)) {
        continue;
      }
      const fullPath = path.join(dir, name);
      if (fs.statSync(fullPath).isDirectory()) {
        walk(fullPath);
      } else if (name.endsWith(".ts")) {
        results.push({
          file: path.relative(projectPath, fullPath),
          content: fs.readFileSync(fullPath, "utf-8"),
        });
      }
    }
  }

  walk(projectPath);
  return results;
}