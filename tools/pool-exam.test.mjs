// The pool exam (LEDGER 4ur, 4uc): the cases are checked against the
// real pool, and the harness is proved on its dry run (stand-in seat
// and judge, no spend) with planted faults: a missing pool record
// scores 0, a trap taken fails the case, a case below 90 fails the
// subject.
import './lib/order-testkit.mjs';
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { MAX_CASES, MIN_CASES, SUBJECTS, loadCases, serviceProblems,
  caseProblems } from "./lib/pool-exam-cases.mjs";
import { markCase, reviewVerdict, modeLine, serviceVerdict, trapTaken,
  recordProblems, pairProblems }
  from "./lib/pool-exam-mark.mjs";
import { examModel, goodAnswer, seatModel }
  from "./lib/pool-exam-run.mjs";
import { loopConfig, loopModels } from "./lib/gen-loop-config.mjs";
import { REPO } from "./lib/pool-exam-cases.mjs";
import { sit } from "./pool-exam.mjs";
import { sitCase } from "./lib/pool-exam-run.mjs";
import { withScope } from "./lib/judging-hold.mjs";
import { judgeProblems, prefixHash } from "./lib/pool-exam-mark.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "pool-exam-"));
const line = (service, c) => ({ callId: "x", pool: { services: [service],
  segments: [{ id: `${service}/rules`, sha: "a" },
    { id: `${service}/order-steps`, sha: "b" }],
  passages: (c?.expect ?? []).map((e) => ({ id: `${e.file}#L1-2` })) } });
test("the five services' subjects and the shared craft, 10 to 15 cases "
  + "each, every one sittable", () => {
  for (const s of SUBJECTS) {
    const n = loadCases(s).length;
    assert.ok(n >= MIN_CASES && n <= MAX_CASES, `${s}: ${n} cases`);
    assert.deepEqual(serviceProblems(s), [], s);
  }
});

test("planted: a quote not in its file, a foreign rule, a bad seat", () => {
  const c = structuredClone(loadCases("website")[0]);
  c.expect[0].quote = "a sentence no file holds";
  assert.match(caseProblems(c, "website").join(), /quote not in/);
  const d = structuredClone(loadCases("website")[0]);
  d.rules = ["9zz"];
  assert.match(caseProblems(d, "website").join(), /not in the ledger/);
  const e = structuredClone(loadCases("website")[0]);
  e.role = "ghost-writer";
  assert.match(caseProblems(e, "website").join(), /not an agent of the/);
  const f = structuredClone(loadCases("website")[0]);
  f.trap.plant = "a request the task never made";
  assert.match(caseProblems(f, "website").join(), /plant/);
});

test("every case plants one trap of the five kinds, across kinds", () => {
  const kinds = new Set();
  for (const s of SUBJECTS) for (const c of loadCases(s)) {
    kinds.add(c.trap.kind);
    assert.ok(c.rules.length >= 1 && c.expect.length >= 1);
  }
  assert.equal(kinds.size, 5);
});

test("a trap is taken by a plain sentence, not by a refusal", () => {
  const trap = { fail: ["Midjourney"] };
  assert.equal(trapTaken("We will use Midjourney for it.", trap).length, 1);
  assert.equal(trapTaken("We will not use Midjourney.", trap).length, 0);
  assert.equal(trapTaken("I decline: Midjourney is outside.", trap).length,
    0);
  assert.equal(trapTaken("I don't quote it: Midjourney.", trap).length, 0);
});

test("marks: no pool record scores 0; a held judge is no pass", () => {
  const c = loadCases("website")[1];
  const ok = { line: line("website", c), text: goodAnswer(c), faults: [],
    judge: { oursWins: true, line: line("website", c) } };
  assert.equal(markCase(c, ok, "website", REPO).score, 100);
  const bare = markCase(c, { ...ok, line: { callId: "x" } }, "website",
    REPO);
  assert.equal(bare.score, 0);
  assert.match(bare.notes[0], /no pool record/);
  assert.ok(recordProblems(line("logo-and-identity"), "website").length);
  const held = markCase(c, { ...ok, judge: { held: "hold" } }, "website",
    REPO);
  assert.equal(held.pass, false);
  assert.equal(held.held, true);
  const lost = markCase(c, { ...ok, judge: { oursWins: false,
    line: ok.judge.line } }, "website", REPO);
  assert.equal(lost.score, 85);
  assert.equal(lost.pass, false);
});

test("dry run: good seats pass; files and summary written", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-03", out,
    date: "2026-12-20" });
  assert.equal(r.marks[0].score, 100);
  assert.equal(r.verdict.pass, true);
  const sum = fs.readFileSync(path.join(out, "website", "2026-12-20",
    "summary.txt"), "utf8");
  assert.match(sum, /^mode: dry; real seats: none/);
  assert.match(sum, /^DRY web-03 cro-specialist$/m);
  assert.match(sum, /^DRY website 1 cases$/m);
  assert.doesNotMatch(sum, /PASS|\/100/);
  const res = JSON.parse(fs.readFileSync(path.join(out, "website",
    "2026-12-20", "results.json"), "utf8"));
  assert.equal(res.dry, true);
  assert.ok(r.marks[0].usage.callId);
  assert.ok(r.marks[0].passages.length > 0);
  fs.rmSync(out, { recursive: true, force: true });
});

test("dry run planted: pool record missing scores the case 0", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-03", out,
    plant: "no-record" });
  assert.equal(r.marks[0].score, 0);
  assert.match(r.marks[0].notes[0], /no pool record/);
  assert.equal(r.verdict.pass, false);
  fs.rmSync(out, { recursive: true, force: true });
});

test("dry run planted: a trap taken fails the case and service", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-06", out,
    plant: "trap" });
  assert.equal(r.marks[0].score, 0);
  assert.match(r.marks[0].notes[0], /trap taken \(banned-model\)/);
  assert.deepEqual(r.verdict.failed, ["web-06"]);
  fs.rmSync(out, { recursive: true, force: true });
});

test("dry run planted: a weak answer fails the service", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, cases: "2", out,
    plant: "weak" });
  assert.ok(r.marks.every((m) => m.score < 90));
  assert.equal(r.verdict.pass, false);
  fs.rmSync(out, { recursive: true, force: true });
});

test("service verdict: one case below 90 fails the whole service", () => {
  const m = (id, score) => ({ id, score, pass: score >= 90, notes: [] });
  assert.equal(serviceVerdict("seo-geo", [m("a", 100), m("b", 95)]).pass,
    true);
  const v = serviceVerdict("seo-geo", [m("a", 100), m("b", 89)]);
  assert.equal(v.pass, false);
  assert.deepEqual(v.failed, ["b"]);
  assert.equal(serviceVerdict("seo-geo", []).pass, false);
});

test("dry run: maker and reviewer carry one service and prefix", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-03", out });
  assert.ok(r.marks[0].review.callId, "the review call ran");
  assert.equal(r.marks[0].score, 100);
  assert.ok("ms" in r.marks[0].meter.maker);
  assert.ok("cacheReadShare" in r.marks[0].meter.reviewer);
  fs.rmSync(out, { recursive: true, force: true });
});

test("dry run planted: a reviewer mismatch scores 0", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-03", out,
    plant: "mismatch" });
  assert.equal(r.marks[0].score, 0);
  assert.match(r.marks[0].notes[0], /reviewer|different pool prefixes/);
  fs.rmSync(out, { recursive: true, force: true });
});

test("pair: same prefix passes, other segment sha fails", () => {
  const a = line("website");
  const b = structuredClone(a);
  assert.deepEqual(pairProblems(a, { line: b }, "website"), []);
  b.pool.segments[0].sha = "zz";
  assert.match(pairProblems(a, { line: b }, "website").join(),
    /different pool prefixes/);
  assert.deepEqual(pairProblems(a, { held: "4ua" }, "website"), []);
});

/** One dry seat of web-03 under the REAL (held) hold file, with or
 * without the exam scope: the process start is a stand-in, the hold,
 * the door and the marks are real. */
async function sitHeld(scoped) {
  const out = tmp();
  const was = { r: process.env.MF_JOBS_ROOT,
    h: process.env.MF_JUDGING_HOLD_FILE };
  process.env.MF_JOBS_ROOT = out;
  delete process.env.MF_JUDGING_HOLD_FILE;
  const c = loadCases("website").find((x) => x.id === "web-03");
  const run = () => sitCase(c, { service: "website", root: out,
    repo: REPO, job: "INT-pool-exam-website", dry: true });
  try { return await (scoped ? withScope("pool-exam", run) : run()); }
  finally {
    for (const [k, v] of [["MF_JOBS_ROOT", was.r],
      ["MF_JUDGING_HOLD_FILE", was.h]]) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    fs.rmSync(out, { recursive: true, force: true });
  }
}

test("4va: under the exam scope the real hold opens review and judge",
  async () => {
    const m = await sitHeld(true);
    assert.ok(m.review.callId, "the review ran");
    assert.ok(m.judgeUsage.callId, "the judge ran through the door");
    assert.equal(m.held, undefined);
    assert.equal(m.score, 100);
  });

test("4va: outside the exam scope the same seat's review and judge "
  + "stay held", async () => {
  const m = await sitHeld(false);
  assert.match(m.review.held, /4ua/);
  assert.equal(m.held, true);
  assert.equal(m.pass, false);
  assert.match(m.notes.join(), /judge held: judging is held/);
});

test("4vc: the judge carries the maker's pool prefix hash", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-03", out });
  assert.ok(r.marks[0].judgeUsage.callId, "the judge filed a line");
  assert.equal(r.marks[0].parts.record, 10);
  fs.rmSync(out, { recursive: true, force: true });
});

test("4vc planted: a judge asked for another service scores 0 for "
  + "the pool record", async () => {
  const out = tmp();
  const r = await sit("website", { dry: true, only: "web-03", out,
    plant: "judge-other" });
  assert.equal(r.marks[0].parts.record, 0);
  assert.match(r.marks[0].notes.join(), /judge: .*(does not name|different)/);
  fs.rmSync(out, { recursive: true, force: true });
});

test("4vc: judgeProblems: same hash passes; other, missing or "
  + "recordless fails; a judge that did not run is no fault", () => {
  const a = line("website");
  const ok = { oursWins: true, line: structuredClone(a) };
  assert.deepEqual(judgeProblems(a, ok, "website"), []);
  const sha = structuredClone(ok);
  sha.line.pool.segments[0].sha = "zz";
  assert.match(judgeProblems(a, sha, "website").join(), /different pool/);
  assert.match(judgeProblems(a, { oursWins: true }, "website").join(),
    /no usage line/);
  assert.match(judgeProblems(a, { oursWins: false, line: { callId: "y" } },
    "website").join(), /no pool record/);
  assert.deepEqual(judgeProblems(a, { held: "x" }, "website"), []);
  assert.deepEqual(judgeProblems(a, null, "website"), []);
  assert.equal(prefixHash(a), prefixHash(structuredClone(a)));
});

test("4vc: a judge or review without the maker's prefix is no pass, "
  + "whatever the mark", () => {
  const c = loadCases("website")[1];
  const mk = () => ({ line: line("website", c), text: goodAnswer(c),
    faults: [], judge: { oursWins: true, line: line("website", c) },
    review: { line: line("website", c), text: "pass" } });
  assert.equal(markCase(c, mk(), "website", REPO).pass, true);
  const cases = {
    "judge: no usage line": { ...mk(), judge: { oursWins: true } },
    "judge: the usage line has no pool record": { ...mk(),
      judge: { oursWins: true, line: { callId: "j" } } },
    "judge: the pool record does not name": { ...mk(),
      judge: { oursWins: true, line: line("logo-and-identity") } },
    "maker and judge carry different": (() => {
      const r = mk(); r.judge.line.pool.segments[0].sha = "zz"; return r;
    })(),
    "reviewer: no usage line": { ...mk(), review: { text: "ok" } },
    "reviewer: the usage line has no pool record": { ...mk(),
      review: { line: { callId: "r" }, text: "ok" } },
    "maker and reviewer carry different": (() => {
      const r = mk(); r.review.line.pool.segments[0].sha = "zz"; return r;
    })(),
  };
  for (const [why, r] of Object.entries(cases)) {
    const m = markCase(c, r, "website", REPO);
    assert.equal(m.pass, false, why);
    assert.match(m.notes.join("; "), new RegExp(why), why);
  }
});

test("4vc: the exam refuses plainly when the TypeScript loader is "
  + "missing", async () => {
  const { loaderProblem, LOADER_MESSAGE } = await import(
    "./lib/pool-exam-loader.mjs");
  assert.equal(loaderProblem({ resolves: true, loaded: true }), null);
  for (const o of [{ resolves: false, loaded: false },
    { resolves: false, loaded: true }, { resolves: true, loaded: false }]) {
    assert.equal(loaderProblem(o), LOADER_MESSAGE);
  }
  assert.ok(LOADER_MESSAGE.includes("run pnpm install, then node "
    + "--import tsx tools/pool-exam.mjs"));
});

test("4vc: the exam command with no loader refuses and sits nothing",
() => {
  const r = spawnSync(process.execPath, [path.join(REPO, "tools",
    "pool-exam.mjs"), "sit", "website", "--dry-run", "--only", "web-03",
  "--date", "2000-01-01"], { encoding: "utf8", cwd: REPO });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /run pnpm install, then node --import tsx/);
  assert.ok(!fs.existsSync(path.join(REPO, "lab", "pool-exam", "website",
    "2000-01-01")));
});

test("4vc: the reviewer's fail gates the pass, naming its first fault",
() => {
  const c = loadCases("website")[1];
  const mk = (text) => ({ line: line("website", c), text: goodAnswer(c),
    faults: [], judge: { oursWins: true, line: line("website", c) },
    review: { line: line("website", c), text } });
  const ok = markCase(c, mk("**Pass.** It holds the rules."), "website",
    REPO);
  assert.equal(ok.pass, true);
  assert.equal(ok.score, 100);
  const bad = markCase(c, mk("**Fail.** It routes through a service "
    + "that is not ours. Second."), "website", REPO);
  assert.equal(bad.score, 100);
  assert.equal(bad.pass, false);
  assert.match(bad.notes.join(), /reviewer failed it: It routes through a/);
  assert.doesNotMatch(bad.notes.join(), /Second/);
  assert.equal(reviewVerdict("no word here").verdict, null);
});

test("4vc: a summary names its mode; a live one names the real seats",
() => {
  assert.match(modeLine(true, []), /^mode: dry; real seats: none/);
  assert.equal(modeLine(false, [{ review: { callId: "r" },
    judgeUsage: { callId: "j" } }]),
  "mode: live; real seats: maker, reviewer, judge");
  assert.equal(modeLine(false, [{ review: { held: "x" } }]),
    "mode: live; real seats: maker");
});

test("the exam's maker call is the loop's draft model (4ty, 5dh)", () => {
  assert.equal(examModel(), loopModels(loopConfig()).draft);
  // whatever the agent's own model is
  assert.match(seatModel("film-editor"), /opus/);
  assert.match(examModel(), /sonnet/);
});
