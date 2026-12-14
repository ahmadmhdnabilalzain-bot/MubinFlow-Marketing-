// Proves unit J2 (strategy layer and creator money) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/social-media-manager";
const LIB = `${PACK}/library/j2`;
const read = (p) => readFileSync(p, "utf8");
const TOPICS = ["kpi-tree", "budget-split", "yearly-arc", "voice-chart",
  "distinctive-assets", "new-platform-test", "creator-contracts",
  "rate-cards", "ambassador-programmes", "creator-roi",
  "partnership-ads-steps"];
const PLAYBOOKS = ["plan-the-strategy-layer", "run-a-creator-deal"];
const EXAMPLES = ["yearly-plan-qamar-gifts", "creator-deal-hayat-clinic"];

test("1 every topic has a file at the bar", () => {
  for (const t of TOPICS) {
    const f = `${LIB}/${t}.md`;
    assert.ok(existsSync(f), `${f} missing`);
    const s = read(f);
    assert.match(s, /## Choosing/, `${t}: no Choosing part`);
    assert.match(s, /why the .* fits and why the nearest/s, `${t}: no why`);
    assert.match(s, /## Quality gate/, `${t}: no quality gate`);
    assert.match(s, /## When to use, and when not/, `${t}: no use rule`);
    assert.match(s, /[Tt]rap/, `${t}: no trap`);
  }
});

test("1 sources S7800 to S7809 exist and are cited", () => {
  const src = read(`${PACK}/sources.md`);
  const all = TOPICS.map((t) => read(`${LIB}/${t}.md`)).join("\n");
  for (let n = 7800; n <= 7809; n++) {
    assert.ok(src.includes(`## S${n}\n`), `S${n} not in sources.md`);
    assert.ok(all.includes(`S${n}]`), `S${n} never cited in a topic file`);
  }
});

test("2 what was run is said, paid tools are not bought", () => {
  assert.match(read(`${LIB}/creator-roi.md`), /## Run here/);
  assert.match(read(`${LIB}/partnership-ads-steps.md`), /Not run here/);
  assert.match(read(`${LIB}/distinctive-assets.md`), OWN);
});

test("3 playbooks with a gate and worked examples", () => {
  for (const p of PLAYBOOKS) {
    const s = read(`${LIB}/${p}.md`);
    assert.match(s, /## Quality gate/);
    assert.match(s, /## Steps/);
  }
  for (const e of EXAMPLES) {
    assert.ok(existsSync(`${LIB}/${e}.md`), `${e} missing`);
    assert.match(read(`${LIB}/${e}.md`), /Fictional client/);
  }
});

test("4 script and its test pass", () => {
  const t = read(`${PACK}/scripts/creator-roi.test.mjs`);
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.match(t, /edge/);
  execFileSync("node", ["--test", `${PACK}/scripts/creator-roi.test.mjs`],
    { stdio: "pipe" });
});

test("5 at least 30 questions, a third expert, 6 selection", () => {
  const qs = ["j2-questions.md", "j2-questions-2.md"]
    .map((f) => read(`evals/social-media-manager/${f}`)).join("\n");
  const heads = qs.match(/^### J2-Q\d+ \((basic|expert|selection)\)/gm);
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
  assert.ok(skill.trimEnd().split("\n").length <= 250, "over 250 lines");
  const router = skill.split("## Files (the router)")[1];
  assert.equal((router.match(/library\/j2\/index\.md/g) || []).length, 1);
});

test("8 the craft map marks the topics held with their file", () => {
  const m = read("docs/assessment/craft-map/social-media-manager.md");
  for (const t of TOPICS) {
    assert.ok(m.includes(`library/j2/${t}.md`), `map lacks ${t}`);
  }
});
