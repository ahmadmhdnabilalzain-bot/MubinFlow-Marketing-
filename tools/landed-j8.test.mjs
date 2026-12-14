// Proves unit J8 (CRO statistics, other models, programme) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/cro-specialist";
const LIB = join(PACK, "library", "j8");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = [
  "bayesian-reading", "sequential-testing", "cuped-worked",
  "sample-ratio-diagnosis", "b2b-pages", "saas-activation",
  "listing-tests", "cart-recovery-on-site", "programme-management",
  "prioritisation-models",
];
const PLAYBOOKS = ["statistics-readout", "programme-review"];
const EXAMPLES = ["stats-readout-souq-fresh",
  "programme-review-sidra-logistics"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S84\d\d\]/.test(t), `${n} cites no S84xx source`);
    assert.ok(/Trap|Failure modes/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(84\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 12, `only ${ids.length} S84xx sources`);
  const mine = src.split(/^## /m).filter((b) => /^S84\d\d\n/.test(b));
  assert.ok(mine.length >= 12);
  assert.ok(mine.every((b) => b.includes("retrieved: 2026-12-14")));
});

test("2 runs are stated and paid tools marked", () => {
  for (const n of ["bayesian-reading", "sequential-testing",
    "cuped-worked", "sample-ratio-diagnosis", "prioritisation-models"]) {
    assert.ok(/[Oo]wn run/.test(flat(read(join(LIB, `${n}.md`)))),
      `${n} states no run`);
  }
  assert.ok(flat(read(join(LIB, "bayesian-reading.md")))
    .match(OWN));
  assert.ok(flat(read(join(LIB, "listing-tests.md")))
    .match(OWN));
});

test("3 playbooks have a gate; examples are invented UAE firms", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(t.includes("Quality gate"), `${n} has no quality gate`);
    assert.ok(t.includes("Trigger:") && t.includes("Failure modes"));
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi|AED/.test(t), `${n} not UAE`);
  }
});

test("4 script runs and its tests pass", () => {
  const s = "check-experiment-stats";
  assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
  const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt), "test has no edge case");
  execFileSync("node", ["--test", join(PACK, "scripts", `${s}.test.mjs`)],
    { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const files = readdirSync("evals/cro-specialist")
    .filter((f) => /^j8-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join("evals/cro-specialist", f));
    assert.ok(t.split("\n").length <= 300, `${f} over 300 lines`);
    const heads = t.match(/^### Q\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => h.includes("(expert)")).length;
    sel += heads.filter((h) => h.includes("(selection)")).length;
    assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
    assert.equal((t.match(/^File:/gm) || []).length, heads.length);
  }
  assert.ok(qs >= 30, `${qs} questions`);
  assert.ok(expert * 3 >= qs, `${expert} expert of ${qs}`);
  assert.ok(sel >= 6, `${sel} selection`);
});

test("6 index links every file; one router item at the end", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) {
    assert.ok(index.includes(`(${f})`), `index lacks ${f}`);
  }
  for (const n of [...FRAMEWORKS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), `${n} not in library/j8`);
  }
  const skill = read(join(PACK, "SKILL.md")).split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/j8/index.md"));
  assert.equal(hits.length, 1);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/cro-specialist.md"));
  for (const w of ["Prioritisation scoring (PIE, ICE, PXL): held",
    "Programme maturity, velocity and stakeholder buy-in: held",
    "Bayesian and sequential methods: held",
    "Variance reduction (CUPED) and sample-ratio checks: held",
    "B2B demo and long-cycle funnels: held",
    "SaaS trial, onboarding and activation: held",
    "Cart recovery and post-purchase flows: held"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/j8/"));
});
