// Proves unit F5 (CRO research, test engineering, page craft) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/cro-specialist";
const LIB = join(PACK, "library", "f5");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = [
  "research-led-model", "jtbd-and-language-mining",
  "card-sorting-and-tree-tests", "first-click-and-five-second",
  "site-search-analysis", "segmentation", "test-engineering",
  "feature-flags", "growthbook-setup", "experiment-qa",
  "multivariate-and-bandits", "pricing-page-tests",
  "headline-and-value-prop", "video-on-page", "merchandising-tests",
  "shipping-and-delivery-messaging", "subscription-flows",
  "channel-scent",
];
const PLAYBOOKS = ["research-sprint", "test-build-and-launch",
  "page-craft-brief"];
const EXAMPLES = ["research-sprint-noor-dental",
  "test-build-marsa-furniture", "page-craft-lamsa-fitness"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S55\d\d\]/.test(t), `${n} cites no S55xx source`);
    assert.ok(/Trap|Failure modes|Pitfalls/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(55\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 40, `only ${ids.length} S55xx sources`);
  assert.ok(ids.every((i) => Number(i) >= 5500));
  const rest = src.slice(src.indexOf("## S5500"));
  const stop = /^## S(?!55\d\d)/m.exec(rest);
  const first = stop ? rest.slice(0, stop.index) : rest;
  assert.ok(!/retrieved: (?!2026-12-13)/.test(first));
});

test("2 runs are stated and paid tools marked", () => {
  const eng = flat(read(join(LIB, "test-engineering.md")));
  assert.ok(eng.includes("Own run on 2026-12-13"));
  assert.ok(eng.match(OWN));
  const tree = flat(read(join(LIB, "card-sorting-and-tree-tests.md")));
  assert.ok(tree.includes("score-tree-test.mjs"));
  assert.ok(tree.match(OWN));
  assert.ok(flat(read(join(LIB, "growthbook-setup.md")))
    .includes("Not run here"));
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

test("4 scripts run and their tests pass", () => {
  for (const s of ["score-tree-test", "check-test-build"]) {
    assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
    const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
    assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
    assert.ok(/edge/.test(tt), `${s} test has no edge case`);
    execFileSync("node", ["--test", join(PACK, "scripts", `${s}.test.mjs`)],
      { stdio: "pipe" });
  }
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const files = readdirSync("evals/cro-specialist")
    .filter((f) => /^f5-questions/.test(f));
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
    assert.ok(files.includes(`${n}.md`), `${n} not in library/f5`);
  }
  const skill = read(join(PACK, "SKILL.md")).split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/f5/index.md"));
  assert.equal(hits.length, 1);
  const lastItem = skill.map((l, i) => [l, i]).filter(([l]) =>
    /^- /.test(l)).pop()[1];
  assert.equal(skill[lastItem], hits[0]);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/cro-specialist.md"));
  for (const w of ["Site search and navigation analysis: held",
    "Jobs-to-be-done and customer language mining: held",
    "Pricing page design and price presentation: held",
    "Multivariate and multi-armed bandit tests: held",
    "Server-side and feature-flag experimentation: held"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/f5/"));
});
