// Proves unit G5 (production and licence costing) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/costing-analyst";
const LIB = `${PACK}/library/g5`;
const read = (p) => readFileSync(p, "utf8");
const TOPICS = ["production-budget-structure", "uae-crew-and-permit-rates",
  "talent-usage-and-buyouts", "music-licence-costing",
  "stock-and-font-licence-costing", "print-runs-and-wastage",
  "influencer-and-creator-fees", "ooh-press-net-from-card",
  "ad-spend-rules", "licence-chain-costing"];
const PLAYBOOKS = ["cost-a-shoot-with-licences", "check-a-supplier-quote"];
const EXAMPLES = ["example-surf-club-film", "example-bakehouse-creator"];

test("1 every topic has a file at the bar", () => {
  for (const t of TOPICS) {
    const f = `${LIB}/${t}.md`;
    assert.ok(existsSync(f), `${f} missing`);
    const s = read(f);
    assert.match(s, /## Choosing/, `${t}: no Choosing part`);
    assert.match(s, /[Ww]hy (the nearest|not)/, `${t}: no why-not`);
    assert.match(s, /## Quality gate/, `${t}: no quality gate`);
    assert.match(s, /## When to use, and when not/, `${t}: no use rule`);
    assert.match(s, /[Tt]rap/, `${t}: no trap`);
    assert.match(s, /[Rr]ule/, `${t}: no rule`);
  }
});

test("1 sources S6000 to S6006 exist and are cited", () => {
  const src = read(`${PACK}/sources.md`);
  const all = TOPICS.concat(PLAYBOOKS, EXAMPLES)
    .map((t) => read(`${LIB}/${t}.md`)).join("\n");
  for (let n = 6000; n <= 6006; n++) {
    assert.ok(src.includes(`## S${n}\n`), `S${n} not in sources.md`);
    assert.ok(all.includes(`S${n}]`), `S${n} never cited`);
  }
});

test("2 what was run is said, paid tools are not bought", () => {
  assert.match(read(`${LIB}/production-budget-structure.md`), /Run here/);
  assert.match(read(`${LIB}/uae-crew-and-permit-rates.md`), /Not run here/);
  assert.match(read(`${LIB}/music-licence-costing.md`), OWN);
  assert.match(read(`${LIB}/stock-and-font-licence-costing.md`),
    OWN);
});

test("3 playbooks with a gate and worked examples", () => {
  for (const p of PLAYBOOKS) {
    const s = read(`${LIB}/${p}.md`);
    assert.match(s, /## Quality gate/);
    assert.match(s, /## Steps/);
  }
  for (const e of EXAMPLES) {
    assert.match(read(`${LIB}/${e}.md`), /Fictional client/);
  }
});

test("4 script and its test pass", () => {
  const t = read(`${PACK}/scripts/budget-check.test.mjs`);
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.match(t, /edge/);
  execFileSync("node", ["--test", `${PACK}/scripts/budget-check.test.mjs`],
    { stdio: "pipe" });
});

test("5 at least 30 questions, a third expert, 6 selection", () => {
  const qs = read("evals/costing-analyst/g5-questions.md");
  const heads = qs.match(/^### G5-Q\d+ \((basic|expert|selection)\)/gm);
  assert.ok(heads.length >= 30, `only ${heads.length} questions`);
  const n = (w) => heads.filter((h) => h.includes(`(${w})`)).length;
  assert.ok(n("expert") * 3 >= heads.length, "under a third expert");
  assert.ok(n("selection") >= 6, "under 6 selection questions");
  assert.equal((qs.match(/^Expected: /gm) || []).length, heads.length);
});

test("6 the index links every file; one Router item; 250 lines", () => {
  const idx = read(`${LIB}/index.md`);
  for (const f of [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(idx.includes(`(${f}.md)`), `index lacks ${f}`);
  }
  const skill = read(`${PACK}/SKILL.md`);
  assert.ok(skill.trimEnd().split("\n").length <= 250);
  const hits = skill.match(/library\/g5\/index\.md/g) || [];
  assert.equal(hits.length, 1, "exactly one Router item for G5");
});

test("8 the craft map marks the topics held with their file", () => {
  const m = read("docs/assessment/craft-map/costing-analyst.md");
  for (const t of TOPICS) {
    assert.ok(m.includes(`library/g5/${t}.md`), `map lacks ${t}`);
  }
});
