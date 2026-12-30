// The last program of the claude roads, stood in for a walk.

/** `claude` on PATH: notes the call and answers, the bar's points too
 * where the system text lists them. */
export const standInClaude = (called: string) => `#!/usr/bin/env node
const fs = require("node:fs");
const a = process.argv;
const at = (f) => a[a.indexOf(f) + 1];
const system = (a.includes("--system-prompt-file")
  ? fs.readFileSync(at("--system-prompt-file"), "utf8")
  : at("--system-prompt")) + "\\n" + fs.readFileSync(0, "utf8");
fs.appendFileSync(${JSON.stringify(called)}, "called\\n");
const ids = (system.split("### The points, by number\\n")[1] ?? "")
  .split("\\n\\nAfter your answer")[0].match(/^- [a-z0-9-]+-\\d+:/gm) ?? [];
const bar = ids.map((l) => l.slice(2) + " met by these words here");
let out = JSON.stringify({ en: "We will look into it today.",
  ar: "سننظر في الأمر اليوم.", settled: true });
if (ids.length) out += "\\n<bar>\\n" + bar.join("\\n") + "\\n</bar>";
console.log(JSON.stringify({ type: "result", result: out,
  total_cost_usd: 0.001, usage: {}, session_id: "s",
  modelUsage: { [at("--model")]: {} } }));
`;

/** What the server's own environment does not set. */
export const SERVER_UNSET = ["MF_USAGE_SERVICE", "MF_ORDER_FILE",
  "MF_USAGE_ORDER", "MF_USAGE_JOB", "MF_USAGE_STEP", "MF_USAGE_ROLE"];
