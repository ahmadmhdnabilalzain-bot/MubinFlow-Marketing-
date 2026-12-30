#!/usr/bin/env node
// The lean-door A/B (LEDGER 4vh): today's door
// (arm A) against a lean door (arm B, tools/lib/lean-door.mjs) on ten
// briefs of the pool's subjects, same Sonnet maker, blind Opus judge.
//   node tools/door-ab.mjs gated            (write lab/door-ab/gated.json)
//   node tools/door-ab.mjs prep             (the ten orders, from the briefs)
//   node tools/door-ab.mjs run --pay|--dry-run [--only id] [--budget usd]
// `run` is by hand, never by the program: it refuses to pay without --pay.
//   node tools/door-ab.mjs report           (docs/verification/w-door-ab.txt)
// The briefs, the answers and the judge's notes stay in lab/private/
// door-ab/ (git-ignored); anything pushed calls the businesses site A to D.
// The judge runs only inside withScope("door-ab") (LEDGER 4vh).
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REPO, servicesOf } from "./lib/model-door.mjs";
import { assembleLean, gatedOf, leftOutOf } from "./lib/lean-door.mjs";
import { ask, JOB, judgeTask, readJudge, SYSTEM } from "./lib/door-ab-run.mjs";
import { assertJudgingOpen, withScope } from "./lib/judging-hold.mjs";
import { SERVICES } from "./lib/knowledge-pool.mjs";
import { doorTokens, sizeRows, sizesText, splitSwap }
  from "./lib/door-split.mjs";
import { isActive, loadScope } from "./lib/ledger-scope.mjs";
import { reportOf } from "./lib/door-ab-report.mjs";
import { useSpawn } from "./lib/claude-spawn.mjs";
import { fakeSeat } from "./lib/door-ab-fake.mjs";
import { openHoldFile } from "./lib/pool-exam-run.mjs";
import { pathToFileURL } from 'node:url';
import { writeAtomic } from './lib/atomic-write.mjs';

export const PRIVATE = path.join(REPO, "lab", "private", "door-ab");
const JUDGE_SYSTEM = "You are a world-class creative director judging two "
  + "agency answers blind. Judge only what is written. Follow the rules "
  + "and knowledge you were given, and name any rule the answers break.";

const models = () => JSON.parse(fs.readFileSync(path.join(REPO, "org",
  "runtime.json"), "utf8")).models;

/** The ten briefs (private), or an error that says where they go. */
export function loadBriefs(dir = PRIVATE) {
  const f = path.join(dir, "briefs.json");
  if (!fs.existsSync(f)) throw new Error(`no briefs at ${f}`);
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

export const GATED_FILE = "lab/door-ab/gated.json";

/** Writes `file` (lab/door-ab/gated.json): per service the rules named only and
 * how each is enforced, and what the lean door leaves out. */
export function writeGated(root = REPO,
  file = path.join(root, GATED_FILE)) {
  const out = { note: "Rules a code gate enforces (checkOutput and the "
    + "gates it calls) are named in one line in the lean door instead of "
    + "carried whole (LEDGER 4vh). `leftOut` is what it does not carry.",
  services: {} };
  for (const s of SERVICES) {
    out.services[s] = { gated: gatedOf([s], root),
      leftOut: leftOutOf([s], root) };
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
  return out;
}

/** The ten orders the door reads the brief of: a signed brief each. */
export function prepOrders(briefs, jobs) {
  for (const b of briefs) {
    const d = path.join(jobs, b.order, "docs");
    fs.mkdirSync(d, { recursive: true });
    writeAtomic(path.join(d, "client-brief.json"), JSON.stringify({
      envelope: { status: "signed-off", signOff: "lab", clientApproval:
        "lab", version: 1, date: "2026-12-20" }, business: b.business,
      audience: b.audience, goal: b.goal, service: b.service }));
    writeAtomic(path.join(jobs, b.order, "order.json"), "{}");
  }
}

const jobsOf = (priv) => path.join(priv, "jobs");
const dirOf = (priv, b) => path.join(jobHome(jobsOf(priv), JOB), b.id);

/** One brief: both makers, then the blind judge. */
export async function runBrief(b, o) {
  const jobs = jobsOf(o.priv);
  const base = { role: b.role, service: b.service, root: jobs,
    dir: dirOf(o.priv, b), order: b.order };
  const model = models()[b.role];
  // split: both arms are today's door; only the owner-rules digest
  // differs (A the whole one, B the service's own cards: LEDGER 4vn)
  const lean = o.split ? undefined : assembleLean(b.role, REPO, {
    service: b.service, order: b.order, jobsRoot: jobs,
    playbook: b.playbook, query: b.task, stepKind: "make" });
  const a = await ask({ ...base, step: `A-${b.id}` }, { model,
    system: SYSTEM(b.role), task: b.task, stepKind: "make",
    swap: o.split ? splitSwap(REPO, b.service) : undefined });
  o.spend(a.costUsd);
  const l = await ask({ ...base, step: `B-${b.id}` }, { model,
    system: SYSTEM(b.role), task: b.task, stepKind: "make", lean });
  o.spend(l.costUsd);
  assertJudgingOpen("the door A/B judge");
  const jm = models()["creative-director"];
  const j = await ask({ ...base, role: "creative-director",
    step: `judge-${b.id}` }, { model: jm, system: JUDGE_SYSTEM,
    stepKind: "review", task: judgeTask(b, { A: a.text, B: l.text }) });
  o.spend(j.costUsd);
  const verdict = readJudge(j.text, b.id);
  return { id: b.id, site: b.site, service: b.service, role: b.role,
    model, judgeModel: j.model, A: slim(a), B: slim(l), verdict,
    judge: { costUsd: j.costUsd, seconds: j.seconds, meter: j.meter },
    prefixChars: { A: a.systemChars, B: l.systemChars },
    carried: lean?.carried, answers: { A: a.text, B: l.text } };
}

const slim = ({ text, ...r }) => r;

function save(priv, r) {
  const ans = path.join(priv, "answers");
  fs.mkdirSync(ans, { recursive: true });
  for (const arm of ["A", "B"]) {
    fs.writeFileSync(path.join(ans, `${r.id}-${arm}.txt`), r.answers[arm]);
  }
  fs.writeFileSync(path.join(priv, `judge-${r.id}.json`), JSON.stringify(
    r.verdict, null, 1));
  const { answers, ...line } = r;
  fs.appendFileSync(path.join(priv, "results.jsonl"),
    `${JSON.stringify(line)}\n`);
}

/** Runs the briefs: a lane a service, in parallel across services and
 * in order inside one (so the second brief reads the warm cache). */
export async function run(o = {}) {
  const priv = o.priv ?? PRIVATE;
  let briefs = loadBriefs(priv);
  if (o.only) briefs = briefs.filter((b) => b.id === o.only);
  prepOrders(briefs, jobsOf(priv));
  const budget = o.budget ?? 30;
  let spent = 0;
  const spend = (u) => {
    spent += u;
    if (spent > budget) throw new Error(`stopped: spend USD ${spent
      .toFixed(2)} passed the budget of USD ${budget}`);
  };
  const lanes = SERVICES.map((s) => briefs.filter((b) => b.service === s))
    .filter((l) => l.length);
  const done = [];
  await withScope("door-ab", () => Promise.all(lanes.map(async (lane) => {
    for (const b of lane) {
      const r = await runBrief(b, { priv, spend, split: o.split });
      save(priv, r); done.push(r);
    }
  })));
  return { done, spent };
}

export function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === "--dry-run") a.dry = true;
    else if (x === "--pay") a.pay = true;
    else if (x === "--split") a.split = true;
    else if (/^--(only|budget|out)$/.test(x)) a[x.slice(2)] = argv[(i += 1)];
    else if (x.startsWith("--")) throw new Error(`unknown ${x}`);
    else a._.push(x);
  }
  return a;
}

/** The sizes section of the split's verification file. */
function splitSizes() {
  const by = doorTokens(REPO);
  return sizesText(sizeRows(REPO, by, Object.keys(by),
    isActive(loadScope(REPO))));
}

const readResults = (priv) => fs.readFileSync(path.join(priv,
  "results.jsonl"), "utf8").split("\n").filter(Boolean).map(JSON.parse);

async function main(argv) {
  const a = parse(argv);
  const [cmd] = a._;
  const priv = a.out ?? PRIVATE;
  if (cmd === "gated") { writeGated(); return 0; }
  if (cmd === "prep") { prepOrders(loadBriefs(priv), jobsOf(priv)); return 0; }
  if (cmd === "report") {
    const f = path.join(REPO, "docs", "verification", a.split
      ? "w-door-split.txt" : "w-door-ab.txt");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, `${a.split ? `${splitSizes()}\n` : ""}${reportOf(
      readResults(priv), a.split)}`);
    console.log(`wrote ${path.relative(REPO, f)}`);
    return 0;
  }
  if (cmd !== "run") throw new Error("usage: door-ab.mjs "
    + "gated|prep|run|report");
  if (!a.dry && !a.pay) {
    throw new Error("the paid run is run by hand: add --pay");
  }
  servicesOf(["website"]);
  if (a.split) process.env.MF_DOOR_SPLIT = "1"; // arm B: the cards
  if (a.dry) {
    useSpawn(fakeSeat());
    process.env.MF_JUDGING_HOLD_FILE = openHoldFile();
    process.env.MF_SPEND_ROOT = fs.mkdtempSync(path.join(os.tmpdir(),
      "door-ab-spend-"));
  }
  const r = await run({ priv, only: a.only, split: a.split,
    budget: a.budget ? Number(a.budget) : 30 });
  console.log(`${r.done.length} briefs, spend USD ${r.spent.toFixed(2)}`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => {
    console.error(e.message); process.exit(2);
  });
}
