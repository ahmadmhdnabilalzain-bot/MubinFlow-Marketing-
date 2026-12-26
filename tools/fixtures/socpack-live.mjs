#!/usr/bin/env node
// A live run of the two social services through the door (LEDGER 4un,
// 4uo): six client questions, asked of the social media manager and the
// community manager, once in the content service (social-content) and
// once in the ads service (social-campaigns). Each answer is checked
// against the rules; the cost of every call is recorded (no cap, 4ui).
//   MF_JOBS_ROOT=<scratch> node tools/fixtures/socpack-live.mjs
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../lib/claude-ask.mjs";
import { readUsageRaw, withUsage, writeCap } from "../lib/usage.mjs";
import { CHECKS, CHECKS_2, QUESTIONS, QUESTIONS_2 } from
  "./socpack-live-checks.mjs";

// `--round2` asks the second set (revision rounds, the ads price).
const ROUND2 = process.argv.includes("--round2");
const ASKS = ROUND2 ? QUESTIONS_2 : QUESTIONS;
const RULES = ROUND2 ? CHECKS_2 : CHECKS;

const root = process.env.MF_JOBS_ROOT;
const JOB = ROUND2 ? "INT-w-socpack-live-2" : "INT-w-socpack-live";
const dir = jobHome(root, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 1000);

const SERVICES = ["social-content", "social-campaigns"];
const ROLES = ["social-media-manager", "community-manager"];
const system = (role) => `You are the ${role.replace(/-/g, " ")} of a UAE `
  + "marketing agency, talking to a client in a chat. Answer in two to "
  + "five plain sentences, in the client's words, from your knowledge. "
  + "Say 'smart', never 'AI'. If the question is not this service's "
  + "work, say which service does it.";

const rows = [];
let n = 0;
for (const service of SERVICES) {
  for (const role of ROLES) {
    for (const [i, q] of ASKS.entries()) {
      n += 1;
      const r = await withUsage({ job: JOB, step: `ask-${n}`, role,
        service }, () => claudeAsk({ work: 'live-proof',
          model: "claude-sonnet-5-6",
        system: system(role), task: q }));
      const verdict = RULES[service][i](r.text);
      rows.push({ n, service, role, q, text: r.text, verdict });
    }
  }
}
const usage = readUsageRaw(dir).filter((l) => l.outcome === "ok");
let total = 0;
for (const x of rows) {
  const u = usage[x.n - 1];
  x.cost = u?.costUsd ?? 0;
  total += x.cost;
  console.log(`\n[${x.n}] service ${x.service}, role ${x.role}`);
  console.log(`Q: ${x.q}`);
  console.log(`A: ${x.text.replace(/\s+/g, " ")}`);
  console.log(`check: ${x.verdict}; cost USD ${x.cost.toFixed(4)}; `
    + `cacheRead ${u?.units?.cacheRead ?? 0}, cacheWrite `
    + `${u?.units?.cacheWrite ?? 0}`);
}
const bad = rows.filter((x) => x.verdict !== "ok");
console.log(`\ncalls ${rows.length}; checks failed ${bad.length}; `
  + `total USD ${total.toFixed(4)}; mean USD ${(total / rows.length)
    .toFixed(4)}`);
process.exitCode = bad.length ? 1 : 0;
