#!/usr/bin/env node
// A live 6-turn chat through the door (LEDGER 4tz): the same role and
// service, the transcript growing. Shows cache read/write tokens per
// turn from the usage lines, and cost against the estimate. Real model
// calls: about USD 1.2 in all (one cold turn, five warm).
//   MF_JOBS_ROOT=<scratch> node tools/fixtures/door-cache-live.mjs
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../lib/claude-ask.mjs";
import { assemble } from "../lib/model-door.mjs";
import { estimateSeatUsd } from "../lib/seat-cost.mjs";
import { readUsageRaw, withUsage, writeCap, jobDir } from "../lib/usage.mjs";

const root = process.env.MF_JOBS_ROOT;
const JOB = "INT-door-cache-live";
const dir = jobHome(root, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 20);
const service = "logo-and-identity", role = "account-manager";
const SAYS = ["Hello, I ordered a logo for my bakery. What happens first?",
  "How many routes will I see?", "And how many rounds of changes?",
  "Can the logo be Arabic only?", "When do the business cards start?",
  "What do you need from me to start?"];
let talk = "";
const k = assemble(role, undefined, { service, query: SAYS[0] });
for (const [i, said] of SAYS.entries()) {
  talk += `\nClient: ${said}`;
  const r = await withUsage({ job: JOB, step: `chat-turn-${i + 1}`, role,
    service }, () => claudeAsk({ work: 'live-proof', model: "claude-sonnet-5-6",
    system: "You are the account manager. Answer the client briefly.",
    task: talk.trim() }));
  talk += `\nAccount manager: ${r.text.replace(/\s+/g, " ").slice(0, 300)}`;
}
const lines = readUsageRaw(dir).filter((l) => l.outcome === "ok");
let tot = 0;
const est = (w) => estimateSeatUsd("sonnet", `${k.prefix}\n${k.tail}`,
  "Hello", 0, { prefix: k.prefix, warm: w });
console.log(`expected: cold USD ${est(false).toFixed(3)}, warm USD `
  + `${est(true).toFixed(3)}; prefix ${k.prefix.length} chars`);
lines.forEach((l, i) => {
  tot += l.costUsd;
  console.log(`turn ${i + 1}: cacheRead ${l.units.cacheRead}, cacheWrite `
    + `${l.units.cacheWrite}, tokensIn ${l.units.tokensIn}, cost USD `
    + `${l.costUsd.toFixed(4)}`);
});
console.log(`total USD ${tot.toFixed(4)}; expected about USD `
  + `${(est(false) + 5 * est(true)).toFixed(2)}`);
