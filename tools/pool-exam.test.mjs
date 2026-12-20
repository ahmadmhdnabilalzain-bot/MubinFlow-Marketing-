// The pool exam (LEDGER 4ur, 4uc): the cases are checked against the
// real pool, and the harness is proved on its dry run (stand-in seat
// and judge, no spend) with planted faults: a missing pool record
// scores 0, a trap taken fails the case, a case below 90 fails the
// service.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { MAX_CASES, MIN_CASES, SERVICES, loadCases, serviceProblems,
  caseProblems } from "./lib/pool-exam-cases.mjs";
import { markCase, serviceVerdict, trapTaken, recordProblems,
  pairProblems }
  from "./lib/pool-exam-mark.mjs";
import { goodAnswer } from "./lib/pool-exam-run.mjs";
import { REPO } from "./lib/pool-exam-cases.mjs";
import { sit } from "./pool-exam.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "pool-exam-"));
const line = (service, c) => ({ callId: "x", pool: { services: [service],
  segments: [{ id: `${service}/rules`, sha: "a" },
    { id: `${service}/order-steps`, sha: "b" }],
  passages: (c?.expect ?? []).map((e) => ({ id: `${e.file}#L1-2` })) } });

test("six services, 10 to 15 cases each, every one sittable", () => {
  for (const s of SERVICES) {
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
  e.role = "creative-director";
  assert.match(caseProblems(e, "website").join(), /not a Sonnet seat/);
  const f = structuredClone(loadCases("website")[0]);
  f.trap.plant = "a request the task never made";
  assert.match(caseProblems(f, "website").join(), /plant/);
});

test("every case plants one trap of the five kinds, across kinds", () => {
  const kinds = new Set();
  for (const s of SERVICES) for (const c of loadCases(s)) {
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
    judge: { oursWins: true } };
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
  const lost = markCase(c, { ...ok, judge: { oursWins: false } },
    "website", REPO);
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
  assert.match(sum, /PASS web-03 cro-specialist 100\/100/);
  assert.match(sum, /SERVICE PASS website 1 cases/);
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
