// W-T3 live run (LEDGER 4su, 4kg): a scratch order copied from a lab
// fixture (never jobs/), three different seats each make one real
// Sonnet call through the door; the trace and the consistency check
// are filed. Cap USD 1.
//   node lab/w-t3/live.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { traceFaults } from "../../tools/lib/order-consistency.mjs";
import { readUsageRaw, withUsage, writeCap } from
  "../../tools/lib/usage.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, "..", "w-flow-make");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "w-t3-"));
fs.cpSync(path.join(fixture, "docs"), path.join(root, "docs"),
  { recursive: true });
fs.copyFileSync(path.join(fixture, "order.json"),
  path.join(root, "order.json"));
const dir = path.join(root, "internal", "INT-w-t3");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 1);

const seat = (role, step, task) => withUsage({ job: "INT-w-t3", step, role,
  root, order: "nakhla-site" }, () => claudeAsk({ model:
  "claude-sonnet-5-5", system: "You are a senior agency specialist.",
  task }));
const tasks = [
  ["copywriter", "writer", "In one sentence, what is this client's "
    + "business and what tone does the brief ask for?"],
  ["account-manager", "account", "In one sentence, what did the client "
    + "sign in the brief?"],
  ["web-developer", "build", "In one sentence, what must the first "
    + "screen of the website say, going by the brief?"]];
const out = [];
for (const [role, step, task] of tasks) {
  const r = await seat(role, step, task);
  out.push(`${role}: ${r.text.replace(/\s+/g, " ").slice(0, 300)}`);
}
const lines = readUsageRaw(dir).filter((l) => l.outcome !== "pending");
const faults = traceFaults(dir, []);
const text = ["W-T3 live run, 2026-12-20: scratch order nakhla-site, "
  + "copied from lab/w-flow-make", "", "ANSWERS", ...out, "",
"TRACE (agent, step, cost, rules version, brief sha256)",
...lines.map((l) => `${l.agent} ${l.step} USD ${l.costUsd} rules `
  + `${l.rules.version} (${l.rules.modules.map((m) => m.id).join(", ")}) `
  + `brief ${l.brief.sha256} v${l.brief.version} packs `
  + `${l.packs.length}`), "", "CONSISTENCY CHECK",
faults.length ? faults.join("\n") : "no fault: one rules version and "
  + "one brief hash on every call", ""].join("\n");
fs.writeFileSync(path.join(here, "..", "..", "docs", "verification",
  "w-t3-same-brief.txt"), text);
console.log(text);
