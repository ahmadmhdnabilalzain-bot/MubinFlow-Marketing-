#!/usr/bin/env node
// The live cache proof of every call path of one service (LEDGER 4ut):
// maker, reviewer and chat each make two real seat calls through the
// door; the warm call must read at least 90 per cent of its input
// tokens from the cache. The judge runs only inside the door A/B's
// scope (4vh), so its figures are read from that run's results.
//   MF_JOBS_ROOT=<scratch> node tools/fixtures/pool-cache-paths-live.mjs
//     <service> [--judge-from lab/private/door-ab/results.jsonl]
// Real calls: one cold Sonnet prefix, one cold Opus prefix, four warm.
// Writes the warm figures to org/pool-cache-live.json.
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../lib/claude-ask.mjs";
import { REPO, RuleBreach } from "../lib/model-door.mjs";
import { readUsageRaw, withUsage, writeCap } from "../lib/usage.mjs";
import { LIVE_FILE } from "../lib/pool-page.mjs";

const [service, flag, from] = process.argv.slice(2);
const root = process.env.MF_JOBS_ROOT;
if (!service || !root) throw new Error("usage: MF_JOBS_ROOT=<scratch> "
  + "pool-cache-paths-live.mjs <service> [--judge-from results.jsonl]");
const MAKER = { website: "copywriter", "logo-and-identity": "logo-designer",
  "social-content": "social-media-manager", "seo-geo": "seo-specialist",
  "social-campaigns": "ppc-specialist",
  "pictures-and-video": "social-media-manager" };
const models = JSON.parse(fs.readFileSync(path.join(REPO, "org",
  "runtime.json"), "utf8")).models;
const JOB = `INT-pool-cache-${service}`;
const dir = jobHome(root, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 20);
const PATHS = [
  ["maker", MAKER[service], "make", ["Name the three things you check "
    + "before you start a piece for a new client, one line each.",
  "Name the one thing a first draft most often gets wrong, in a line."]],
  ["reviewer", "quality-reviewer", "review", ["Name the three checks you "
    + "run first on a piece handed to you, one line each.",
  "Name the fault you send back most often, in a line."]],
  ["chat", "account-manager", "make", ["Client: Hello, what happens "
    + "first after I order?", "Client: And how many rounds of changes "
    + "do I get?"]]];

async function call(name, role, step, task, i) {
  try {
    await withUsage({ job: JOB, step: `${name}-${i + 1}`, role, service },
      () => claudeAsk({ work: 'live-proof', model: models[role], step,
        system: `You are the ${role}. Answer briefly.`, task }));
  } catch (err) { if (!(err instanceof RuleBreach)) throw err; }
}

const day = new Date().toISOString().slice(0, 10);
const out = {};
for (const [name, role, step, tasks] of PATHS) {
  for (const [i, task] of tasks.entries()) {
    await call(name, role, step, task, i);
  }
  const l = readUsageRaw(dir).filter((x) => x.step === `${name}-2`).at(-1);
  out[name] = { role, model: l.model, tokensIn: l.units.tokensIn,
    cacheRead: l.units.cacheRead, cacheWrite: l.units.cacheWrite, day };
}
if (flag === "--judge-from") {
  const j = fs.readFileSync(from, "utf8").split("\n").filter(Boolean)
    .map(JSON.parse).filter((r) => r.service === service
      && r.judge.meter.cacheRead > 0).at(-1);
  if (j) {
    const m = j.judge.meter;
    out.judge = { role: "creative-director", model: j.judgeModel,
      tokensIn: m.input + m.cacheRead + m.cacheWrite,
      cacheRead: m.cacheRead, cacheWrite: m.cacheWrite, day };
  }
}
const f = path.join(REPO, LIVE_FILE);
const all = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8"))
  : { note: ["Warm-call cache figures by service and call path, written",
    "by tools/fixtures/pool-cache-paths-live.mjs from real seat calls",
    "(LEDGER 4ut). Tokens in count what was read from and written to",
    "the cache. The report pages and a test read this file."],
  services: {} };
all.services[service] = { ...all.services[service], ...out };
fs.writeFileSync(f, `${JSON.stringify(all, null, 1)}\n`);
let bad = 0;
for (const [name, m] of Object.entries(out)) {
  const share = m.cacheRead / m.tokensIn;
  if (share < 0.9) bad += 1;
  console.log(`${service} ${name} (${m.role}, ${m.model}): warm call `
    + `tokensIn ${m.tokensIn}, cacheRead ${m.cacheRead}, cacheWrite `
    + `${m.cacheWrite}, share ${(share * 100).toFixed(1)}%`);
}
const cost = readUsageRaw(dir).reduce((n, l) => n
  + (Number(l.costUsd) || 0), 0);
console.log(`spend USD ${cost.toFixed(2)}; ${bad ? "FAIL" : "pass"}: `
  + "every warm call must read at least 90% from the cache");
process.exit(bad ? 1 : 0);
