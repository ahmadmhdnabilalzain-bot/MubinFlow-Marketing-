#!/usr/bin/env node
// The live proof of R4 (W-REACH-POOL, LEDGER 4kg, 4vc, 4vb): real calls
// through the door and the usage gateway, on the Claude session, with
// the new pool. A website call as the maker and again as the reviewer,
// a social-content call as the writer and again as the reviewer: each
// is asked what its system text says about the block or studio list,
// and the cache read and write of every call is printed. Spend on fal:
// none (no picture or film model is called).
//   MF_JOBS_ROOT=<scratch> node --import tsx \
//     tools/fixtures/w-reach-pool-live.mjs
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../lib/claude-ask.mjs";
import { assemble } from "../lib/model-door.mjs";
import { readUsageRaw, withUsage, writeCap } from "../lib/usage.mjs";

const MODEL = "claude-sonnet-5-6";
const dir = jobHome(process.env.MF_JOBS_ROOT, "INT-w-reach-pool");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 30);
const WEB = "Answer in at most 90 words, from your system text only: "
  + "(1) the ids of the blocks you may place on a page, (2) how a block "
  + "is placed, (3) the rule for particle-form, (4) the title and meta "
  + "description limits and the share tags the build checks.";
const REEL = "Answer in at most 60 words, from your system text only: "
  + "(1) the family headings of the studio catalogue for a reel, (2) "
  + "two components of the type-in-motion family and what each needs, "
  + "(3) what the plate picture's source id is.";
const CALLS = [
  ["website", "web-developer", "maker", WEB],
  ["website", "creative-director", "reviewer", WEB],
  ["social-content", "copywriter", "maker", REEL],
  ["social-content", "creative-director", "reviewer", REEL]];
const only = process.argv[2];
for (const [service, role, seat, task] of CALLS) {
  if (only && service !== only) continue;
  const k = assemble(role, undefined, { service });
  console.log(`\n${service} / ${role} (${seat}): door prefix `
    + `${k.prefix.length} chars`);
  const answer = await withUsage({ job: "INT-w-reach-pool",
    step: `${service}-${seat}`, role, service }, () => claudeAsk({
      work: 'live-proof', 
    model: MODEL, system: `You are the ${role}. Answer plainly.`, task }));
  console.log(`  answer: ${String(answer.text ?? answer).replace(/\s+/g,
    " ")}`);
}
console.log("\nusage lines:");
let tin = 0; let tread = 0;
for (const l of readUsageRaw(dir).filter((x) => x.outcome === "ok")) {
  const u = l.units;
  tin += u.tokensIn; tread += u.cacheRead;
  console.log(`${l.step.padEnd(26)} ${l.role.padEnd(18)} in `
    + `${String(u.tokensIn).padStart(7)} read ${String(u.cacheRead)
      .padStart(7)} write ${String(u.cacheWrite).padStart(7)} hit `
    + `${(100 * u.cacheRead / u.tokensIn).toFixed(1).padStart(5)}% `
    + `reported USD ${l.costUsd.toFixed(4)}`);
}
console.log(`total: ${tread} of ${tin} input tokens read from the cache`);
