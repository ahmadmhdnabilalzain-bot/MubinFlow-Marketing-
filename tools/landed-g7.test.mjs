// Proves unit G7 (statistics depth, customer analytics) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { runScriptTests } from './lib/script-test.mjs';

// 4gi: nothing goes to the owner; the client's account holder exports
const OWN = /client's account holder exports them/;

const PACK = "skills/marketing-analyst";
const LIB = join(PACK, "library", "g7");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = [
  "descriptive-statistics", "regression", "bayesian-reading",
  "multiple-comparisons", "anomaly-detection", "causal-methods",
  "response-curves", "share-of-search", "power-by-metric",
  "segmentation-rfm", "propensity-churn", "promotion-lift",
  "basket-analysis", "app-cohorts", "social-influencer-lift",
  "organic-analytics", "arabic-name-matching", "arabic-reporting",
];
const PLAYBOOKS = ["playbook-statistics-readout",
  "playbook-causal-readout", "playbook-customer-analytics"];
const EXAMPLES = ["example-stats-readout-zahra-home",
  "example-causal-readout-sharjah-cafes", "example-rfm-najm-pharmacy"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S62\d\d\]/.test(t), `${n} cites no S62xx source`);
    assert.ok(/Trap|Traps/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(62\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 24, `only ${ids.length} S62xx sources`);
  assert.ok(ids.every((i) => Number(i) >= 6200));
  const first = src.slice(src.indexOf("## S6200"),
    src.indexOf("## S9600") < 0 ? undefined : src.indexOf("## S9600"));
  // read on 2026-12-13; a later re-read keeps its own, real date
  const today = new Date().toISOString().slice(0, 10);
  const dates = [...first.matchAll(/retrieved: (\S+)/g)].map((m) => m[1]);
  assert.ok(dates.length >= 24, `only ${dates.length} dates`);
  assert.deepEqual(dates.filter((d) => !/^\d{4}-\d\d-\d\d$/.test(d)
    || d < "2026-12-13" || d > today), []);
});

test("2 runs are stated and paid or unrun tools marked", () => {
  for (const n of ["descriptive-statistics", "bayesian-reading",
    "multiple-comparisons", "causal-methods", "arabic-name-matching"]) {
    assert.ok(flat(read(join(LIB, `${n}.md`)))
      .includes("Own run on 2026-12-13"), `${n} states no run`);
  }
  assert.ok(flat(read(join(LIB, "share-of-search.md")))
    .match(OWN));
  assert.ok(flat(read(join(LIB, "social-influencer-lift.md")))
    .includes("estimated"));
  assert.ok(flat(read(join(LIB, "organic-analytics.md")))
    .includes("Not run here"));
  assert.ok(flat(read(join(LIB, "causal-methods.md")))
    .includes("not run"));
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

test("4 the script runs and its test passes", () => {
  const s = join(PACK, "scripts", "stat-checks");
  assert.ok(existsSync(`${s}.mjs`));
  const tt = read(`${s}.test.mjs`);
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt), "test has no edge case");
  runScriptTests(`${s}.test.mjs`);
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const files = readdirSync("evals/marketing-analyst")
    .filter((f) => /^g7-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join("evals/marketing-analyst", f));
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
    assert.ok(files.includes(`${n}.md`), `${n} not in library/g7`);
  }
  const skill = read(join(PACK, "SKILL.md")).split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/g7/index.md"));
  assert.equal(hits.length, 1);
  const items = skill.filter((l) => /^- /.test(l));
  assert.ok(items.slice(-2).includes(hits[0]));
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/marketing-analyst.md"));
  for (const w of ["Descriptive statistics and distributions: **held**",
    "Bayesian methods and priors: **held**",
    "Multiple comparisons and peeking: **held**",
    "Customer segmentation (RFM, clustering): **held**",
    "Propensity and churn models: **held**",
    "Arabic data and name matching: **held**"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/g7/"));
});
