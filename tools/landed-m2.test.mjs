// Proves unit M2 (UAE content rules, CRM and email) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const PACK = "skills/crm-email-specialist";
const LIB = `${PACK}/library/e3`;
const read = (p) => readFileSync(p, "utf8");
const TOPICS = ["arabic-merge-fields", "language-preference",
  "crm-calendar-uae", "uae-benchmarks", "chatbot-voice-callback",
  "choosing-channel-and-flows"];

test("every topic file has the bar parts and fits the cap", () => {
  for (const t of TOPICS) {
    const s = read(`${LIB}/${t}.md`);
    assert.match(s, /## Choosing/, t);
    assert.match(s, /## Quality gate/, t);
    assert.match(s, /## When to use, and when not/, t);
    assert.ok(s.trimEnd().split("\n").length <= 250, `${t} too long`);
  }
});

test("playbook has a gate and two worked examples", () => {
  const s = read(`${LIB}/uae-content-rules-playbook.md`);
  assert.match(s, /## Quality gate/);
  assert.match(s, /Worked example 1/);
  assert.match(s, /Worked example 2/);
  assert.ok(existsSync(`${LIB}/index.md`));
  const idx = read(`${LIB}/index.md`);
  for (const t of [...TOPICS, "uae-content-rules-playbook"]) {
    assert.ok(idx.includes(`(${t}.md)`), `index misses ${t}`);
  }
});

test("sources S10100 to S10106 exist and are cited", () => {
  const src = read(`${PACK}/sources.md`);
  const all = [...TOPICS, "uae-content-rules-playbook"]
    .map((t) => read(`${LIB}/${t}.md`)).join("\n");
  for (let n = 10100; n <= 10106; n++) {
    assert.ok(src.includes(`## S${n}\n`), `S${n} missing`);
    assert.ok(all.includes(`S${n}`), `S${n} not cited`);
  }
});

test("router item exists and SKILL.md stays within 250 lines", () => {
  const s = read(`${PACK}/SKILL.md`);
  assert.match(s, /\(library\/e3\/index\.md\)/);
  assert.ok(s.trimEnd().split("\n").length <= 250);
});

test("evals hold 30 questions, selection and expert depth", () => {
  const s = read("evals/crm-email-specialist/e3-questions.md");
  const n = (s.match(/^### E3-Q\d+/gm) || []).length;
  assert.ok(n >= 30, `${n} questions`);
  assert.ok((s.match(/\(selection\)/g) || []).length >= 6);
  assert.ok((s.match(/\(expert\)/g) || []).length >= n / 3 - 1);
  assert.ok(s.trimEnd().split("\n").length <= 300);
});

test("script and its test exist; the map marks the topics held", () => {
  assert.ok(existsSync(`${PACK}/scripts/merge-check.mjs`));
  assert.ok(existsSync(`${PACK}/scripts/merge-check.test.mjs`));
  const m = read("docs/assessment/craft-map/crm-email-specialist-2.md");
  assert.match(m, /library\/e3\/arabic-merge-fields\.md/);
  assert.match(m, /library\/e3\/crm-calendar-uae\.md/);
});

test("the sweep removed foreign data-centre regions", () => {
  const b = read(`${PACK}/frameworks/platform-braze-moengage.md`);
  assert.ok(!/Indonesia|Singapore|Australia/.test(b));
});
