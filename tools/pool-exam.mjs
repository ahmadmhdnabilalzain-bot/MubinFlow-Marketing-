#!/usr/bin/env node
// The pool exam (LEDGER 4ur, 4uc; docs/briefs/w-pool-exam.md): each
// service's agents sit cases that show they reach and apply the
// service's pool, marked at 90 of 100.
//   node tools/pool-exam.mjs sit <subject> [--cases n] [--dry-run]
//     [--plant trap|weak|no-record] [--only id] [--judge-model m]
//   node tools/pool-exam.mjs check [subject]   (the cases against the pool)
// A real sit spends Claude calls (one seat and one judge a case); a
// dry run swaps stand-ins for both and spends nothing. Results go to
// lab/pool-exam/<service>/<date>/ with a summary line a case.
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { REPO, SUBJECTS, loadCases, serviceProblems }
  from "./lib/pool-exam-cases.mjs";
import { lineOf, modeLine, serviceVerdict } from "./lib/pool-exam-mark.mjs";
import { openHoldFile, sitCase } from "./lib/pool-exam-run.mjs";
import { withScope } from "./lib/judging-hold.mjs";
import { loaderProblem, loaderState } from "./lib/pool-exam-loader.mjs";
import { pathToFileURL } from 'node:url';

export function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === "--dry-run") a.dry = true;
    else if (/^--(cases|plant|only|judge-model|date)$/.test(x)) {
      a[x.slice(2)] = argv[(i += 1)];
    } else if (x.startsWith("--")) throw new Error(`unknown ${x}`);
    else a._.push(x);
  }
  return a;
}

const today = () => new Date(Date.now() + 4 * 3600_000).toISOString()
  .slice(0, 10);

/** Sits a service; returns { verdict, marks, dir }. */
export async function sit(service, o = {}, repo = REPO) {
  if (!SUBJECTS.includes(service)) {
    throw new Error(`no pool subject ${service}`);
  }
  let cases = loadCases(service, repo);
  if (o.only) cases = cases.filter((c) => c.id === o.only);
  if (o.cases) cases = cases.slice(0, Number(o.cases));
  const dir = path.join(o.out ?? path.join(repo, "lab", "pool-exam"),
    service, o.date ?? today());
  const jobs = path.join(dir, "jobs");
  fs.mkdirSync(jobs, { recursive: true });
  const env = { MF_JOBS_ROOT: process.env.MF_JOBS_ROOT,
    MF_JUDGING_HOLD_FILE: process.env.MF_JUDGING_HOLD_FILE };
  process.env.MF_JOBS_ROOT = jobs;
  if (o.dry) process.env.MF_JUDGING_HOLD_FILE = openHoldFile();
  const marks = [];
  try {
    // the owner's lift of the review and judge holds (4va) is for this
    // run only: the scope is set here, by code, and nowhere else
    await withScope("pool-exam", async () => {
      for (const c of cases) {
        marks.push(await sitCase(c, { service, root: jobs, repo,
          job: `INT-pool-exam-${service}`.slice(0, 60), dry: o.dry,
          plant: o.plant, judgeModel: o["judge-model"] }));
      }
    });
  } finally {
    for (const [k, v] of Object.entries(env)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
  const verdict = serviceVerdict(service, marks);
  fs.writeFileSync(path.join(dir, "results.json"), `${JSON.stringify({
    service, date: o.date ?? today(), dry: !!o.dry, verdict, marks }, null,
  1)}\n`);
  const end = o.dry ? `DRY ${service} ${verdict.cases} cases`
    : `${verdict.pass ? "SUBJECT PASS" : "SUBJECT FAIL"} ${service} `
    + `${verdict.cases} cases, mean ${verdict.mean}, failed `
    + `${verdict.failed.join(",") || "none"}`;
  fs.writeFileSync(path.join(dir, "summary.txt"), `${[modeLine(!!o.dry,
    marks), ...marks.map((m) => lineOf(m, !!o.dry)), end].join("\n")}\n`);
  return { verdict, marks, dir };
}

async function main(argv) {
  const a = parse(argv);
  const [cmd, service] = a._;
  if (cmd === "reach") {
    const { offlineReach } = await import("./lib/pool-exam-cases.mjs");
    for (const c of loadCases(service)) {
      const r = await offlineReach(c, service);
      console.log(`${c.id} ${r.hit}/${r.of} (${r.passages} passages)`
        + `${r.miss.length ? ` missing ${r.miss.join(", ")}` : ""}`);
    }
    return 0;
  }
  if (cmd === "check") {
    const bad = (service ? [service] : SUBJECTS).flatMap((s) =>
      serviceProblems(s));
    for (const b of bad) console.error(b);
    console.log(bad.length ? `${bad.length} problems` : "cases ok");
    return bad.length ? 1 : 0;
  }
  if (cmd !== "sit" || !service) throw new Error("usage: pool-exam.mjs "
    + "sit <subject> [--cases n] [--dry-run]");
  const missing = loaderProblem(loaderState());
  if (missing) throw new Error(missing);
  const r = await sit(service, a);
  console.log(fs.readFileSync(path.join(r.dir, "summary.txt"), "utf8")
    .trim());
  return r.verdict.pass ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
    console.error(e.message); process.exit(2);
  });
}
