#!/usr/bin/env node
// Live scenario of the pool boundary (LEDGER 4tz): the real `make`
// command of tools/visual-flow.mjs, the real tool host, store, runner and
// gateway, the REAL pool (no stub segments), the website's services as
// make-host names them ("always" is a pack scope the pool drops). The
// model is a scripted session: no model call, USD 0.
//   node --import tsx tools/fixtures/make-host-pool-scenario.mjs
import fs from "node:fs";
import path from "node:path";
import { loopConfig } from "../lib/gen-loop-config.mjs";
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, writesRead,
} from "../lib/make-testkit.mjs";
import { run } from "../lib/concept-flow-kit.mjs";

const say = (s = "") => console.log(s);
const UP = { scenario: "upgrade", websiteStudy: { url: "https://e.com/",
  logoFound: "yes" }, review: { enough: true, gaps: [], by:
  "account-manager", briefVersion: 1, scenario: "upgrade",
at: "2026-12-16T09:00:00Z" } };

const w = workdir("pool-boundary");
process.env.MF_JOBS_ROOT = w.jobs;
const file = openOrder(w.dir, UP, { job: "agency-only" });
const o = { "job-number": w.job, "name-ar": "مخبز الصباح" };
// the shipped config with the hold open and NO stub pool: the real pool
const loop = { ...loopConfig(), reviewHold: { held: false } };
say("make-host on a website step, real pool, services always + website");
await run("make", file, "business-read", o, { loop, session: inOrder(
  writesRead(readText()), says("VERDICT: approved\nGrounded.")) });
const order = read(file);
const made = await run("make", file, "client-brief", o, { loop,
  session: inOrder(submits(briefInput(order)), signs("demo-bakery",
    "client-brief")) });
say(`  make client-brief exit ${made.code}`);
for (const l of made.out.split("\n").filter(Boolean).slice(0, 3)) {
  say(`  | ${l.slice(0, 140)}`);
}
const runs = path.join(w.dir, "runs");
const files = fs.existsSync(runs) ? fs.readdirSync(runs) : [];
for (const f of files.filter((x) => /loop\.json$/.test(x))) {
  const r = JSON.parse(fs.readFileSync(path.join(runs, f), "utf8"));
  say(`  record ${f}: stage ${r.stage}, status ${r.status}, service `
    + `${r.service}, pool ${r.pool.segments.map((s) => s.id).join(",")}`);
}
if (made.code !== 0) process.exit(1);
