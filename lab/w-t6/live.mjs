// W-T6 live run (LEDGER 4sk, 4kg): three real calls through the door,
// the rules block a stable cacheable prefix. The usage lines show what
// each call read from or wrote to the cache. Cap USD 0.3.
//   MF_JOBS_ROOT=<dir> node lab/w-t6/live.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";

const root = process.env.MF_JOBS_ROOT;
const dir = path.join(root, "internal", "INT-w-t6");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 0.3);
const ask = (role, step) => withUsage({ job: "INT-w-t6", step, role,
  root, preBrief: true }, () => claudeAsk({ model: "claude-sonnet-5-5",
  system: "You are a senior agency specialist.",
  task: "Reply with the single word: ready." }));
await ask("copywriter", "call-1");
await ask("copywriter", "call-2");
await ask("web-developer", "call-3");
const lines = readUsageRaw(dir).filter((l) => l.outcome !== "pending");
const out = ["W-T6 live run, 2026-12-20: three real Sonnet calls", "",
  "step agent costUsd tokensIn cacheRead cacheWrite rules",
  ...lines.map((l) => [l.step, l.agent, l.costUsd, l.units.tokensIn,
    l.units.cacheRead, l.units.cacheWrite, l.rules.version].join(" ")),
  ""].join("\n");
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),
  "trace.txt"), out);
console.log(out);
