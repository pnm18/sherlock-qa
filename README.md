# Sherlock QA

An AI agent that looks for bugs in Playwright (TypeScript) automation projects. Built with the Anthropic API and TypeScript.

## What it does

| Feature | Status |
|---|---|
| Code review of a Playwright project (flaky locators, weak assertions, hard-coded data, POM design) | Working |
| Failure triage: classifies a failed test as script bug, flaky or app defect | Working, tested on one failure type |
| App explorer: explores the app under test to find defects | Planned |

## How it works

1. Reads all `.ts` files of a Playwright project (skips `node_modules`, reports and test results).
2. Sends them to Claude with a reviewer prompt.
3. Writes the findings to `report.md`, each with the file, the problem, why it matters and a fix.

For triage, it reads the failure output of a test and returns a verdict, a confidence level, the evidence and a fix.

## Setup

```
npm install
```

Create a `.env` file with your own API key (it is git-ignored):

```
ANTHROPIC_API_KEY=your-key-here
```

## Usage

Review a project:

```
npx tsx src/index.ts <path-to-playwright-project>
```

Triage a failure:

```
npx tsx src/triageCli.ts <path-to-failure-output-file>
```

## Example

`report.md` in this repo is a real review of my SauceDemo Playwright framework. `samples/` holds a real failure output used for triage.

## App Explorer (small version)

Opens SauceDemo, logs in as problem_user, collects product image sources and failed network requests, and asks Claude to review them. The review is saved to explorer-report.md.
Run: npx tsx src/explorer.ts

Limits: works only on SauceDemo for now. Checks one page. The AI review can change between runs, so verify its findings.

## Notes

AI findings are suggestions and need a human check. In my testing I verified each finding against the code before acting on it.