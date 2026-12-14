// Proves unit M6 (social-media-manager tool depth) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const PACK = "skills/social-media-manager";
const LIB = `${PACK}/library/m6`;
const read = (p) => readFileSync(p, "utf8");
const TOPICS = ["audience-model", "insights-catalogue",
  "live-settings-and-encoders", "mobile-editing-and-link-tools",
  "inbox-suites-and-care-handoff", "account-recovery", "sector-approvals",
  "shoot-logistics", "capacity-model", "choose-route-and-format"];
const PLAYBOOKS = ["run-a-live-event", "secure-and-hand-over-accounts"];
const EXAMPLES = ["live-launch-bayt-fitness", "accounts-handover-dar-clinic"];

test("1 every topic file is at the bar", () => {
  for (const t of TOPICS) {
    const f = `${LIB}/${t}.md`;
    assert.ok(existsSync(f), `${f} missing`);
    const s = read(f);
    assert.match(s, /## Choosing/, t);
    assert.match(s, /why the choice fits and why the nearest/, t);
    assert.match(s, /## Quality gate/, t);
    assert.match(s, /## When to use, and when not/, t);
  }
});

test("1 own sources S10500 to S10503 exist and are cited", () => {
  const src = read(`${PACK}/sources.md`);
  const all = TOPICS.map((t) => read(`${LIB}/${t}.md`)).join("\n");
  for (let n = 10500; n <= 10503; n++) {
    assert.ok(src.includes(`## S${n}\n`), `S${n} missing`);
    assert.ok(all.includes(`S${n}]`), `S${n} never cited`);
  }
});

test("2 what was run and what was not read is said", () => {
  assert.match(read(`${LIB}/capacity-model.md`), /## Run here/);
  assert.match(read(`${LIB}/insights-catalogue.md`), /could\s+not be read/);
  assert.match(read(`${LIB}/live-settings-and-encoders.md`), /owner/);
});

test("3 playbooks and fictional examples", () => {
  for (const p of PLAYBOOKS) {
    assert.match(read(`${LIB}/${p}.md`), /## Steps/);
    assert.match(read(`${LIB}/${p}.md`), /## Quality gate/);
  }
  for (const e of EXAMPLES) assert.match(read(`${LIB}/${e}.md`), /Fictional/);
});

test("4 script and its test pass", () => {
  const t = read(`${PACK}/scripts/capacity.test.mjs`);
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.match(t, /edge/);
  execFileSync("node", ["--test", `${PACK}/scripts/capacity.test.mjs`],
    { stdio: "pipe" });
});

test("5 questions: 30 or more, a third expert, 6 selection", () => {
  const qs = ["m6-questions.md", "m6-questions-2.md"]
    .map((f) => read(`evals/social-media-manager/${f}`)).join("\n");
  const heads = qs.match(/^### M6-Q\d+ \((basic|expert|selection)\)/gm);
  assert.ok(heads.length >= 30);
  const n = (w) => heads.filter((h) => h.includes(`(${w})`)).length;
  assert.ok(n("expert") * 3 >= heads.length);
  assert.ok(n("selection") >= 6);
  assert.equal((qs.match(/^Expected: /gm) || []).length, heads.length);
});

test("6 index links all; one Router item; 250 lines", () => {
  const idx = read(`${LIB}/index.md`);
  for (const f of [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(idx.includes(`(${f}.md)`), `index lacks ${f}`);
  }
  const skill = read(`${PACK}/SKILL.md`);
  assert.ok(skill.trimEnd().split("\n").length <= 250);
  const router = skill.split("## Files (the router)")[1];
  assert.equal((router.match(/library\/m6\/index\.md/g) || []).length, 1);
});

test("8 the craft map marks the topics held with their file", () => {
  const m = read("docs/assessment/craft-map/social-media-manager.md");
  for (const t of TOPICS) assert.ok(m.includes(`library/m6/${t}.md`), t);
  assert.match(m, /- Thin: 0\n- Missing: 0/);
});
