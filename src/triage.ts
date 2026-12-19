import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are Sherlock QA, a senior test automation engineer.
You will be given the failure output of one Playwright test.
Decide the most likely cause and classify it as exactly one of:
- SCRIPT_BUG: the test itself is wrong (bad expected value, bad locator, bad wait)
- FLAKY: the failure looks timing- or environment-related and may pass on rerun
- APP_DEFECT: the application behaves wrongly compared to what a reasonable test expects

Reply in this format:
Verdict: <one of the three>
Confidence: <low, medium or high>
Evidence: <2-3 lines quoting the key facts from the output>
Fix: <what to change>

Do not guess beyond the evidence. If the evidence is not enough, say so.`;

export async function triageFailure(failureText: string) {
  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: failureText }],
  });

  const block = response.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text : "";
}