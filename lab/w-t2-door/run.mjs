// Door trace (LEDGER 4sk): a website step and a social piece through
// the real knowledge door and the real usage gateway, with the model's
// answer scripted (the owner's judging hold, LEDGER 4oj, stops a real
// call; no paid call is made). Writes trace.jsonl: one line a call with
// the agent, the pack hashes and the rules version it carried, and a
// planted breach that the output judge stops.
//   node --import tsx lab/w-t2-door/run.mjs [out-dir]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gatedCommand, readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = fs.mkdtempSync("/tmp/door-run-");
const dir = path.join(root, "internal", "INT-door-trace");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 2);

// every call names its service: the door opens that pool first (4xx)
const SERVICE = { "social-piece": "social-content" };
const step = (role, name, text) => withUsage({ job: "INT-door-trace",
  step: name, role, root,
  service: SERVICE[name] ?? "seo-geo" }, () => gatedCommand({
  provider: "anthropic", model: "claude-sonnet-5-5", estimateUsd: 0.05 },
async (k) => ({ costUsd: 0, units: {}, requestId: `trace-${name}`,
  text, carried: k.text.length })));

await step("creative-director", "website-first-screen",
  "Bakeries that sell out by nine. Order the sourdough range today.");
await step("copywriter", "social-piece",
  "Sourdough that waits for no one. Fresh at 7am, gone by noon.");
try {
  await step("copywriter", "planted-breach",
    "Since this is just a small shop, a simple basic site will do.");
} catch (e) { console.log("stopped:", e.message.slice(0, 90)); }
try {
  await step("not-an-agent", "planted-no-agent", "x");
} catch (e) { console.log("refused:", e.message.slice(0, 90)); }

const lines = readUsageRaw(dir).filter((l) => l.outcome !== "pending");
fs.writeFileSync(path.join(process.argv[2] ?? here, "trace.jsonl"), lines.map((l) =>
  JSON.stringify({ step: l.step, agent: l.agent, outcome: l.outcome,
    rules: l.rules, packs: l.packs, breach: l.breach })).join("\n") + "\n");
console.log(lines.map((l) => `${l.step}: ${l.agent} ${l.outcome} `
  + `${l.packs.length} packs, rules ${l.rules.version}`).join("\n"));
