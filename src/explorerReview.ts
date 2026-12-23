import Anthropic from "@anthropic-ai/sdk";
import "dotenv/config";



const client = new Anthropic();

const SYSTEM_PROMPT = `You are Sherlock QA, a senior tester.
You will get facts collected from a web page by a browser script.
Say which facts look like real defects and which look normal.
For each defect give: what you saw, why it is suspicious, and how confident you are (low, medium or high).
Use only the facts given. Do not invent problems.`;

export async function reviewFindings(findings: string) {
  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: findings }],
  });
  const block = response.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text : "";
}