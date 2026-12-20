// Real maker calls through the door (LEDGER 4sk, 4sm): a website first
// screen by the creative director and a social caption by the copywriter,
// each a real Claude call, cap USD 2. No judge is run (4oj).
//   MF_JOBS_ROOT=<dir> node lab/w-t2-door/live.mjs
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";

const root = process.env.MF_JOBS_ROOT;
const dir = path.join(root, "internal", "INT-door-live");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 2);
const ask = (role, step, task) => withUsage({ job: "INT-door-live", step,
  role, root, order: "door-live" }, () => claudeAsk({
  model: "claude-sonnet-5-5", system: "You are a senior agency specialist.",
  task }));
const a = await ask("creative-director", "website-first-screen",
  "Write the headline and one supporting line for the first screen of "
  + "a Dubai sourdough bakery's website. Plain, confident, UAE English.");
const b = await ask("copywriter", "social-piece",
  "Write one Instagram caption, at most 40 words, for the same bakery "
  + "launching a sourdough range.");
console.log(a.text, "\n---\n", b.text);
fs.writeFileSync(new URL("live-trace.jsonl", import.meta.url),
  readUsageRaw(dir).filter((l) => l.outcome !== "pending").map((l) =>
    JSON.stringify({ step: l.step, agent: l.agent, model: l.model,
      costUsd: l.costUsd, outcome: l.outcome, rules: l.rules,
      packs: l.packs })).join("\n") + "\n");
