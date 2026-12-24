// Proves unit H8 (review method and language) landed: files, tags, rules,
// scripts, evals, router item, sources and craft map, per
// docs/briefs/u-fill-3.md and LEDGER 4gt, 4gx.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { accept, findPlan } from
  "../skills/quality-reviewer/scripts/oc-plan.mjs";
import { lint } from "../skills/quality-reviewer/scripts/arabic-lint.mjs";
import { sniff } from "../skills/quality-reviewer/scripts/c2pa-sniff.mjs";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/quality-reviewer";
const D = "library/review-method";
const read = (p) => fs.readFileSync(p, "utf8");
const pack = (p) => read(path.join(PACK, p));
const METHODS = ["acceptance-sampling", "test-case-design",
  "regression-review", "defect-root-cause", "brief-traceability",
  "approach-fit", "arabic-proof-rows", "back-translation-panel",
  "gulf-register-rubric", "platform-policy-rows", "claim-substantiation",
  "provenance-check"].map((n) => `${D}/${n}.md`);
const PLAYBOOKS = ["review-method-run", "claims-and-provenance-run"]
  .map((n) => `${D}/${n}.md`);
const INDEX = `${D}/index.md`;
const Q = ["evals/quality-reviewer/review-method-questions.md",
  "evals/quality-reviewer/review-method-questions-2.md"];

test("every method file has a Choosing part, a trap and a rule", () => {
  for (const f of [...METHODS, ...PLAYBOOKS]) {
    assert.match(pack(f), /Choosing/, `${f} lacks a Choosing part`);
    assert.match(pack(f), /Rejected/, `${f} states no rejected alternative`);
  }
  for (const f of METHODS) {
    assert.match(pack(f), /Trap|trap/, f);
    assert.match(pack(f), /Rule[s]?:|Rule of reading|Rule\b/, f);
  }
});

test("files stay under 300 lines and 80 characters", () => {
  const all = [...METHODS, ...PLAYBOOKS, INDEX]
    .map((f) => path.join(PACK, f)).concat(Q);
  for (const f of all) {
    const lines = read(f).split("\n");
    assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
    for (const l of lines) assert.ok(l.length <= 80, `${f}: ${l}`);
  }
});

test("each topic's method is in its file", () => {
  const need = [
    ["acceptance-sampling", ["AQL", "OC curve", "producer's risk", "n 43",
      "ISO 2859-1"]],
    ["test-case-design", ["equivalence", "boundary", "pairwise", "decision"]],
    ["regression-review", ["impact map", "found, not stated", "ssim"]],
    ["defect-root-cause", ["five whys", "pareto", "escape", "containment"]],
    ["brief-traceability", ["forward gap", "backward gap", "matrix"]],
    ["approach-fit", ["alternatives", "reversibility", "five questions"]],
    ["arabic-proof-rows", ["hamza", "tatweel", "060C", "diacritics"]],
    ["back-translation-panel", ["never sees the original", "panel",
      "shifted"]],
    ["gulf-register-rubric", ["15 or more of 16", "steadiness", "cultural"]],
    ["platform-policy-rows", ["three layers", "last updated", "unverified"]],
    ["claim-substantiation", ["E1", "E4", "qualifier", "expiry"]],
    ["provenance-check", ["C2PA", "caBX", "APP11", "trusted", "SynthID"]],
  ];
  for (const [n, words] of need) {
    const t = pack(`${D}/${n}.md`).toLowerCase();
    for (const w of words) assert.ok(t.includes(w.toLowerCase()), `${n}: ${w}`);
    if (n === "acceptance-sampling") assert.match(t, OWN, n);
  }
});

test("each file says what was run or read, and what could not be", () => {
  for (const f of METHODS) {
    assert.match(pack(f), /run here|Run here|needed a run|Run:/, f);
  }
  const idx = pack(INDEX);
  assert.match(idx, /What this unit did not close/);
  assert.match(pack(`${D}/provenance-check.md`),
    /Needs the owner|Needs the|managing-director agent/i);
});

test("the playbooks have steps, a gate and two worked examples", () => {
  for (const f of PLAYBOOKS) {
    const t = pack(f);
    assert.match(t, /^## Steps/m, f);
    assert.match(t, /^## Quality gate/m, f);
    assert.equal((t.match(/^## Worked example/gm) || []).length, 2, f);
    assert.match(t, /\(invented\)/, f);
  }
});

test("oc-plan: the plan meets both risks and refuses a hole", () => {
  const { n, c } = findPlan(500, 0.01, 0.08);
  assert.deepEqual([n, c], [63, 2]);
  assert.ok(accept(500, 20, 0, 0.1) > 0.1, "plan (20, 0) accepts 10% bad");
});

test("arabic-lint and c2pa-sniff each fail a bad input", () => {
  assert.ok(lint("هل تريد?").length > 0);
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xda, 0, 2]);
  assert.equal(sniff(jpeg).verdict, "no-marks");
  for (const s of ["oc-plan", "arabic-lint", "c2pa-sniff"]) {
    assert.ok(fs.existsSync(path.join(PACK, `scripts/${s}.test.mjs`)), s);
  }
});

test("at least 30 questions, a third expert, 6 selection", () => {
  const txt = Q.map(read).join("\n");
  const heads = [...txt.matchAll(/^### RM\d+ \((\w+)\)/gm)].map((m) => m[1]);
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const expert = heads.filter((h) => h !== "core").length;
  assert.ok(expert * 3 >= heads.length, `${expert} expert of ${heads.length}`);
  assert.ok(heads.filter((h) => h === "selection").length >= 6);
  assert.equal((txt.match(/^Expected answer:/gm) || []).length, heads.length);
});

test("the router line, the index and the sources", () => {
  const skill = pack("SKILL.md");
  assert.ok(skill.trimEnd().split("\n").length <= 250);
  const router = skill.split("## Router")[1];
  assert.ok(router.includes(`(${INDEX})`), "index not in the router");
  const idx = pack(INDEX);
  for (const f of [...METHODS, ...PLAYBOOKS]) {
    const n = path.basename(f);
    assert.ok(idx.includes(`(${n})`), `${n} not in the index`);
  }
  const src = pack("sources.md");
  const ids = [...src.matchAll(/^## (S75\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 10, `${ids.length} sources in S7500+`);
  assert.ok(ids.includes("S7500") && ids.includes("S7509"));
});

test("the craft map marks the topics held with their files", () => {
  const t = read("docs/assessment/craft-map/quality-reviewer.md");
  for (const k of ["T06", "T13", "T14", "T15", "T18", "T48", "T49", "T50",
    "T59", "T61", "T63", "T70", "T71"]) {
    const m = t.match(new RegExp(`- ${k} [^\\n]*: (\\w+)\\.`));
    assert.equal(m && m[1], "HELD", k);
  }
  assert.match(t, /Filled in unit H8/);
});
