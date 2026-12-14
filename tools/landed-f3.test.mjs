// Proves unit F3 (social platform depth and content craft) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/social-media-manager";
const LIB = `${PACK}/library/f3`;
const read = (p) => readFileSync(p, "utf8");
const TOPICS = ["facebook-groups-and-events", "platform-linkedin-depth",
  "platform-x-depth", "snap-lenses", "tiktok-shop-and-live",
  "meta-business-suite-map", "story-arcs", "humour-and-memes",
  "pacing-models", "caption-rules", "audio-clips",
  "accessibility-settings"];
const PLAYBOOKS = ["build-platform-presence", "craft-a-short-post"];
const EXAMPLES = ["presence-zahra-kitchen", "craft-fanar-optics"];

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
    assert.match(s, /[Rr]ule/, `${t}: no rule`);
  }
});

test("1 sources S5300 to S5313 exist and are cited", () => {
  const src = read(`${PACK}/sources.md`);
  const all = TOPICS.map((t) => read(`${LIB}/${t}.md`)).join("\n");
  for (let n = 5300; n <= 5313; n++) {
    assert.ok(src.includes(`## S${n}\n`), `S${n} not in sources.md`);
    assert.ok(all.includes(`S${n}]`), `S${n} never cited in a topic file`);
  }
});

test("2 what was run is said, paid tools are not bought", () => {
  assert.match(read(`${LIB}/caption-rules.md`), /Run here/);
  assert.match(read(`${LIB}/accessibility-settings.md`), /run here/);
  assert.match(read(`${LIB}/snap-lenses.md`), /Not run here/);
  assert.match(read(`${LIB}/audio-clips.md`), OWN);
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
  assert.ok(existsSync(`${PACK}/scripts/caption-check.mjs`));
  const t = read(`${PACK}/scripts/caption-check.test.mjs`);
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.match(t, /edge/);
  execFileSync("node", ["--test", `${PACK}/scripts/caption-check.test.mjs`],
    { stdio: "pipe" });
});

test("5 at least 30 questions, a third expert, 6 selection", () => {
  const qs = ["f3-questions.md", "f3-questions-2.md"]
    .map((f) => read(`evals/social-media-manager/${f}`)).join("\n");
  const heads = qs.match(/^### F3-Q\d+ \((basic|expert|selection)\)/gm);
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
  const lines = skill.trimEnd().split("\n").length;
  assert.ok(lines <= 250, "SKILL.md over 250 lines");
  const router = skill.split("## Files (the router)")[1];
  const hits = router.match(/library\/f3\/index\.md/g) || [];
  assert.equal(hits.length, 1, "exactly one Router item for F3");
});

test("8 the craft map marks the topics held with their file", () => {
  const m = read("docs/assessment/craft-map/social-media-manager.md");
  for (const t of TOPICS) {
    assert.ok(m.includes(`library/f3/${t}.md`), `map lacks ${t}`);
  }
});
