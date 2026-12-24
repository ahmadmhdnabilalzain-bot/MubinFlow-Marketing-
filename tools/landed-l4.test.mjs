// Proves unit L4 (onboarding intake risk, discovery, success plan) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { runScriptTests } from './lib/script-test.mjs';
import { seatSpends } from "./lib/money-seats.mjs";

const PACK = "skills/client-onboarding";
const LIB = join(PACK, "library", "l4");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = [
  "client-due-diligence", "conflicts-log", "sector-budget-norms",
  "data-migration", "nda-dpa-clause-set", "government-vendor-registration",
  "workshop-method", "customer-discovery-inputs", "brand-audit",
  "competitor-baseline", "time-to-value", "client-education",
  "pulse-check", "sector-onboarding-variants", "package-and-kickoff-choice",
];
const PLAYBOOKS = ["discovery-workshop", "intake-risk-screen",
  "success-plan-90"];
const EXAMPLES = ["intake-risk-najma-jewellery", "workshop-clinic-tala",
  "success-plan-sama-travel"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S93\d\d\]|\[judgment\]/.test(t), `${n} cites nothing`);
    assert.ok(/Trap/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(93\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 10, `only ${ids.length} S93xx sources`);
  const first = src.slice(src.indexOf("## S9300"));
  assert.ok(!/retrieved: (?!2026-12-14)/.test(first));
});

test("2 runs are stated and paid tools marked", () => {
  const dm = flat(read(join(LIB, "data-migration.md")));
  assert.ok(dm.includes("Own run on 2026-12-14"));
  const ex = flat(read(join(LIB, "intake-risk-najma-jewellery.md")));
  assert.ok(ex.includes("on 2026-12-14 gave"));
  for (const [page, words] of [["brand-audit.md", "need the owner"],
    ["competitor-baseline.md", "needs the owner"]]) {
    const text = read(join(LIB, page));
    assert.ok(flat(text).includes(words), page);
    assert.deepEqual(seatSpends(text), [], page);
  }
  assert.ok(flat(read(join(LIB, "competitor-baseline.md")))
    .includes("not run here"));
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

test("4 the script runs and its tests pass", () => {
  const s = "dedupe-import";
  assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
  const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt), "no edge case");
  runScriptTests(join(PACK, "scripts", `${s}.test.mjs`));
});

test("5 at least 30 questions: a third expert, 8 selection", () => {
  const dir = "evals/client-onboarding";
  const files = readdirSync(dir).filter((f) => /^l4-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join(dir, f));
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
  assert.ok(sel >= 8, `${sel} selection`);
});

test("6 index links every file; one router item at the end", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) assert.ok(index.includes(`(${f})`), `no ${f}`);
  for (const n of [...FRAMEWORKS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), `${n} not in library/l4`);
  }
  const skill = read(join(PACK, "SKILL.md")).split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/l4/index.md"));
  assert.equal(hits.length, 1);
  const items = skill.map((l, i) => [l, i]).filter(([l]) => /^- /.test(l));
  assert.equal(skill[items.pop()[1]], hits[0]);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/client-onboarding.md"));
  for (const w of ["Legacy data migration (CRM, lists, past results):",
    "Workshop facilitation (brand, goals, personas): held",
    "Brand audit: logo, voice, claims, gaps: held",
    "30-60-90 day success plan: held"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/l4/"));
});
