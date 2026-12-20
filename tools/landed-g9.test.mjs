// Proves unit G9 (research, brand and strategy toolkit) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/marketing-strategist";
const LIB = join(PACK, "library", "g9");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const FRAMEWORKS = [
  "brand-architecture", "brand-platform", "brand-tracking",
  "distinctive-assets", "voice-strategy", "claims-and-cause",
  "new-offer-stage-gate", "brand-valuation", "sampling",
  "questionnaire-design", "interview-method", "price-research",
  "mmm-scoping", "customer-value-segments", "strategy-tools",
  "category-design", "budgeting-method", "okrs",
];
const PLAYBOOKS = ["brand-audit", "board-memo", "research-plan"];
const EXAMPLES = ["price-research-sahm-tutoring",
  "brand-audit-dar-al-ward", "board-and-okrs-noor-clinic"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of FRAMEWORKS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S64\d\d\]/.test(t), `${n} cites no S64xx source`);
    assert.ok(/Trap|Failure modes/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(64\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 25, `only ${ids.length} S64xx sources`);
  assert.ok(ids.every((i) => Number(i) >= 6400));
  const first = src.slice(src.indexOf("## S6400"),
    src.includes("## S9200") ? src.indexOf("## S9200") : undefined);
  assert.ok(!/retrieved: (?!2026-12-13)/.test(first));
});

test("2 runs are stated and paid tools marked", () => {
  const s = flat(read(join(LIB, "sampling.md")));
  assert.ok(s.includes("Own run on 2026-12-13"));
  const p = flat(read(join(LIB, "price-research.md")));
  assert.ok(p.includes("Own run on 2026-12-13"));
  assert.ok(p.match(OWN));
  assert.ok(flat(read(join(LIB, "mmm-scoping.md"))).includes("Not run here"));
  assert.ok(flat(read(join(LIB, "interview-method.md")))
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
    assert.ok(/nvented/.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi|AED/.test(t), `${n} not UAE`);
  }
});

test("4 scripts run and their tests pass", () => {
  for (const s of ["sample-size", "price-meter"]) {
    assert.ok(existsSync(join(PACK, "scripts", `${s}.mjs`)));
    const tt = read(join(PACK, "scripts", `${s}.test.mjs`));
    assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
    assert.ok(/edge/.test(tt), `${s} test has no edge case`);
    execFileSync("node", ["--test", join(PACK, "scripts", `${s}.test.mjs`)],
      { stdio: "pipe" });
  }
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  const files = readdirSync("evals/marketing-strategist")
    .filter((f) => /^g9-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join("evals/marketing-strategist", f));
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
    assert.ok(files.includes(`${n}.md`), `${n} not in library/g9`);
  }
  const skill = read(join(PACK, "SKILL.md")).trimEnd().split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/g9/index.md"));
  assert.equal(hits.length, 1);
  const lastItem = skill.map((l, i) => [l, i]).filter(([l]) =>
    /^- /.test(l) && !l.includes("ambition-index.md")).pop()[1];
  assert.equal(skill[lastItem], hits[0]);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/marketing-strategist.md"));
  for (const w of ["Classic strategy tools (SWOT, PESTLE, five forces, "
    + "Ansoff): held", "Brand tracking and health measures: held",
  "Tone of voice and verbal identity strategy: held",
  "Quantitative research methods: conjoint, MaxDiff, price sensitivity: "
    + "held", "Agile marketing, OKRs and planning rhythm: held"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/g9/"));
});
