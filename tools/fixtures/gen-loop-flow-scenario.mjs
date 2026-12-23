#!/usr/bin/env node
// Live scenario of the lifecycle loop (LEDGER 4ty, 4kg, 4ua): the real
// `make` and `signoff` commands of tools/visual-flow.mjs, the real tool
// host and product store, the real runner and gateway; the model is a
// scripted session (no model call, USD 0). The client brief is made by
// its maker (the draft, filed for review) and then goes to its signer
// (the review and final). Shown: (A) under the shipped hold (4ua) the
// maker files for review and the sign-off is NOT run, nothing is signed;
// (B) with the hold open in a test config only, the signer runs and the
// brief is signed. Each step files a loop record beside its run.
//   node --import tsx tools/fixtures/gen-loop-flow-scenario.mjs
import fs from "node:fs";
import path from "node:path";
import { loopConfig } from "../lib/gen-loop-config.mjs";
import { config } from "../lib/gen-loop-testkit.mjs";
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, writesRead,
} from "../lib/make-testkit.mjs";
import { run } from "../lib/concept-flow-kit.mjs";

const say = (s = "") => console.log(s);
const NAME = { "name-ar": "مخبز الصباح" };
const UP = { scenario: "upgrade", websiteStudy: { url: "https://e.com/",
  logoFound: "yes" }, review: { enough: true, gaps: [], by:
  "account-manager", briefVersion: 1, scenario: "upgrade",
at: "2026-12-16T09:00:00Z" } };

async function flow(title, loop) {
  const w = workdir("loop-flow");
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, UP, { job: "agency-only" });
  const o = { "job-number": w.job, ...NAME };
  await run("make", file, "business-read", o, { loop, session: inOrder(
    writesRead(readText()), says("VERDICT: approved\nGrounded.")) });
  const order = read(file);
  const made = await run("make", file, "client-brief", o, { loop,
    session: inOrder(submits(briefInput(order)), signs("demo-bakery",
      "client-brief")) });
  say(title);
  say(`  make client-brief exit ${made.code}`);
  for (const l of made.out.split("\n").filter(Boolean).slice(0, 4)) {
    say(`  | ${l.slice(0, 140)}`);
  }
  const runs = path.join(w.dir, "runs");
  const files = fs.existsSync(runs) ? fs.readdirSync(runs) : [];
  for (const f of files.filter((x) => /client-brief.*loop\.json$/.test(x))) {
    const r = JSON.parse(fs.readFileSync(path.join(runs, f), "utf8"));
    say(`  record ${f}: stage ${r.stage}, status ${r.status}, pool `
      + `${r.pool.segments.map((s) => s.id).join(",")}`);
  }
  const after = read(file);
  say(`  signed-off records: ${(after.records ?? []).filter((x) =>
    x.artifact === "client-brief" && x.kind === "sign-off").length}`);
}

say("PART A: the shipped hold (4ua)");
await flow("held", { ...loopConfig(), stubPool: loopConfig()
  .testStubPool });
say();
say("PART B: hold open in a test config only");
await flow("open", config(false));
