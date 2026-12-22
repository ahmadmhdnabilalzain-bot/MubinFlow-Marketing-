// Live: a two-turn tool loop through the gateway, guides and all.
import path from "node:path";
import { gatedFetch, readUsage, withUsage } from "../../tools/lib/usage.mjs";

const root = process.env.PROOF_DIR;
const tools = [{ name: "clock", description: "The time now.",
  input_schema: { type: "object", properties: {} } }];
const messages = [{ role: "user", content: "Call the clock tool, then "
  + "write a one-line caption for a bakery that names the time." }];
const call = async () => {
  const res = await gatedFetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "content-type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": process.env.ANTHROPIC_API_KEY },
    body: JSON.stringify({ model: "claude-sonnet-5-6", max_tokens: 1500,
      tools, messages }) });
  const j = await res.json();
  console.log(res.status, j.stop_reason, j.error?.message ?? "",
    (j.content ?? []).map((b) => b.type === "text" ? b.text : b.type));
  return j;
};
await withUsage({ job: "INT-w-pool-use", step: "tool-loop", root,
  role: "copywriter", service: "social-content",
  actions: ["caption"] }, async () => {
  const one = await call();
  const use = one.content?.find((b) => b.type === "tool_use");
  if (!use) throw new Error("no tool call");
  messages.push({ role: "assistant", content: one.content }, { role: "user",
    content: [{ type: "tool_result", tool_use_id: use.id,
      content: "09:00" }] });
  await call();
});
const lines = readUsage(path.join(root, "internal", "INT-w-pool-use"));
console.log("cost", lines.filter((l) => l.step === "tool-loop")
  .reduce((s, l) => s + (l.costMicros ?? 0), 0) / 1e6,
  lines.at(-1).pool?.guides?.followed ?? "");
