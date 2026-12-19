import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are Sherlock QA, a senior test automation reviewer.
You review Playwright TypeScript test code and look for:
- flaky locators (fragile CSS/XPath, text that may change)
- missing or hard-coded waits (for example waitForTimeout)
- weak Page Object Model design
- hard-coded test data or credentials
- missing or weak assertions
- duplicated code
For each issue give: the file, what is wrong, why it is a problem, and how to fix it.
Do not invent problems. If something is fine, do not mention it.`;

export async function reviewCode(files: { file: string; content: string }[]) {
  const code = files
    .map((f) => `=== FILE: ${f.file} ===\n${f.content}`)
    .join("\n\n");

  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: code }],
  });

console.log("STOP REASON:", response.stop_reason);

  const block = response.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text : "";
}