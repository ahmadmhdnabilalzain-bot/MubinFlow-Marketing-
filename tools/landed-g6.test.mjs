// Proves unit G6 (email build, deliverability, CRM platforms) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { runScriptTests } from './lib/script-test.mjs';

import { seatSpends } from "./lib/money-seats.mjs";
const PACK = "skills/crm-email-specialist";
const LIB = `${PACK}/library/g6`;
const read = (p) => readFileSync(p, "utf8");
const TOPICS = ["email-client-rendering", "mjml-build", "rtl-email-build",
  "accessible-email", "bulk-sender-thresholds", "inbox-placement-tests",
  "spam-filter-model", "esp-and-ip-choice", "send-time-method",
  "transactional-and-newsletter", "email-attribution", "flow-holdouts",
  "hubspot-reference", "zoho-reference", "salesforce-reference",
  "esp-reference", "whatsapp-template-api", "identity-and-cdp",
  "pipeline-reporting", "push-and-rcs"];
const PLAYBOOKS = ["integrations", "build-and-test-an-email",
  "wire-a-crm-flow"];
const EXAMPLES = ["build-najd-dates-eid-email", "wire-baraka-studio-leads"];

test("1 every topic has a file at the bar", () => {
  for (const t of TOPICS) {
    const f = `${LIB}/${t}.md`;
    assert.ok(existsSync(f), `${f} missing`);
    const s = read(f);
    assert.match(s, /## Choosing/, `${t}: no Choosing part`);
    assert.match(s, /why the choice fits and why the nearest/s,
      `${t}: no why`);
    assert.match(s, /## Quality gate/, `${t}: no quality gate`);
    assert.match(s, /## When to use, and when not/, `${t}: no use rule`);
    assert.match(s, /[Tt]rap/, `${t}: no trap`);
    assert.match(s, /[Rr]ule/, `${t}: no rule`);
  }
});

test("1 sources S6100 to S6122 exist and are cited", () => {
  const src = read(`${PACK}/sources.md`);
  const all = [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]
    .map((t) => read(`${LIB}/${t}.md`)).join("\n");
  for (let n = 6100; n <= 6122; n++) {
    assert.ok(src.includes(`## S${n}\n`), `S${n} not in sources.md`);
    assert.ok(all.includes(`S${n}`), `S${n} never cited in the unit`);
  }
});

test("2 what was run is said; paid tools are not bought", () => {
  assert.match(read(`${LIB}/email-client-rendering.md`), /run here/i);
  assert.match(read(`${LIB}/mjml-build.md`), /Run here/);
  assert.match(read(`${LIB}/rtl-email-build.md`), /Run here/);
  assert.match(read(`${LIB}/spam-filter-model.md`), /Not run here/);
  assert.match(read(`${LIB}/whatsapp-template-api.md`), /Not run/);
  for (const f of ["hubspot-reference", "zoho-reference",
    "integrations"]) {
    const page = read(`${LIB}/${f}.md`);
    assert.match(page, /need(s)?\s+the\s+owner/);
    assert.deepEqual(seatSpends(page), []);
  }
});

test("3 playbooks with a gate and worked examples", () => {
  for (const p of ["build-and-test-an-email", "wire-a-crm-flow"]) {
    const s = read(`${LIB}/${p}.md`);
    assert.match(s, /## Quality gate/);
    assert.match(s, /## Steps/);
  }
  assert.match(read(`${LIB}/integrations.md`), /## Quality gate/);
  for (const e of EXAMPLES) {
    assert.ok(existsSync(`${LIB}/${e}.md`), `${e} missing`);
    assert.match(read(`${LIB}/${e}.md`), /Fictional client/);
  }
});

test("4 script and its test pass", () => {
  assert.ok(existsSync(`${PACK}/scripts/email-check.mjs`));
  const t = read(`${PACK}/scripts/email-check.test.mjs`);
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.match(t, /edge/);
  runScriptTests(`${PACK}/scripts/email-check.test.mjs`);
});

test("5 at least 30 questions, a third expert, 6 selection", () => {
  const qs = ["g6-questions.md", "g6-questions-2.md"]
    .map((f) => read(`evals/crm-email-specialist/${f}`)).join("\n");
  const heads = qs.match(/^### G6-Q\d+ \((basic|expert|selection)\)/gm);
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
  assert.ok(skill.trimEnd().split("\n").length <= 250,
    "SKILL.md over 250 lines");
  const router = skill.split("## Router")[1];
  const hits = router.match(/library\/g6\/index\.md/g) || [];
  assert.equal(hits.length, 1, "exactly one Router item for G6");
});

test("8 the craft maps mark the topics held with their file", () => {
  const m = ["crm-email-specialist.md", "crm-email-specialist-2.md"]
    .map((f) => read(`docs/assessment/craft-map/${f}`)).join("\n");
  const held = ["email-client-rendering", "mjml-build", "rtl-email-build",
    "accessible-email", "bulk-sender-thresholds", "inbox-placement-tests",
    "spam-filter-model", "esp-and-ip-choice", "send-time-method",
    "transactional-and-newsletter", "email-attribution", "flow-holdouts",
    "hubspot-reference", "zoho-reference", "salesforce-reference",
    "esp-reference", "identity-and-cdp", "pipeline-reporting",
    "integrations", "push-and-rcs"];
  for (const t of held) {
    assert.ok(m.includes(`library/g6/${t}.md`), `map lacks ${t}`);
  }
});
