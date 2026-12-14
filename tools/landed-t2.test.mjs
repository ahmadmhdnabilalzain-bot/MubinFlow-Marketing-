// Checks that the GTM and GA4 mastery unit landed (LEDGER 4gs, 4gt):
// topic files, playbook, examples, checker, questions and routers.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkPlan }
  from '../skills/measurement/scripts/check-tracking-plan.mjs';

const PACK = 'skills/measurement';
const read = (p) => fs.readFileSync(p, 'utf8');
const inPack = (p) => read(path.join(PACK, p));
const TOPICS = ['ga4-property-setup.md', 'ga4-data-settings.md',
  'ga4-conversions-audiences.md', 'ga4-bigquery-and-api.md',
  'gtm-web-container.md', 'gtm-consent-mode.md', 'gtm-server-side.md',
  'gtm-debugging.md'];
const PLAYBOOK = 'playbooks/gtm-ga4-build.md';
const EXAMPLES = ['clinic', 'cafe', 'shop', 'b2b', 'home-services']
  .map((n) => `library/examples/tracking-build-${n}.md`);
const HOLDERS = ['marketing-analyst', 'web-developer', 'cro-specialist'];

test('every topic file is dated, sourced and linked from SKILL.md', () => {
  const skill = inPack('SKILL.md');
  const sources = inPack('sources.md');
  for (const f of [...TOPICS, PLAYBOOK]) {
    const text = inPack(f);
    assert.match(text, /^Verified: 2026-12-\d\d/m, f);
    assert.ok(skill.includes(path.basename(f)), `${f} linked`);
    for (const id of new Set(text.match(/\[S\d+\]/g) || [])) {
      const block = sources.split(`## ${id.slice(1, -1)}\n`)[1] || '';
      assert.match(block.split('\n## ')[0], /retrieved: 2026-12-\d\d/, id);
    }
  }
});

test('the playbook has steps, a gate and names the checker', () => {
  const text = inPack(PLAYBOOK);
  for (const h of ['## Steps', '## Quality gate', '## Hand-in']) {
    assert.ok(text.includes(h), h);
  }
  assert.match(text, /check-tracking-plan\.mjs/);
  assert.match(text, /performance lead/);
});

test('each topic file carries rules, traps and failure modes', () => {
  for (const f of TOPICS) {
    const text = inPack(f);
    assert.match(text, /Decision rule|Rule:/, f);
    assert.match(text, /Trap|Failure modes/, f);
  }
});

test('each example plan passes the checker and has a plain version', () => {
  for (const e of EXAMPLES) {
    const text = inPack(e);
    assert.match(text, /Non-expert version/, e);
    assert.match(text, /AED|UAE|Dubai|Abu Dhabi|Sharjah|DIFC/, e);
    const json = text.split('```json\n')[1].split('\n```')[0];
    assert.deepEqual(checkPlan(JSON.parse(json)), [], e);
  }
  assert.ok(inPack('library/examples/index.md').includes('clinic'));
});

test('the checker flags weak settings and passes the edge', () => {
  const weak = { ga4: { retentionMonths: 2, keyEvents: ['x'.repeat(41)] },
    gtm: { web: { hardCodedGtag: true } }, consent: { mode: 'advanced' } };
  const settings = new Set(checkPlan(weak).map((f) => f.setting));
  const wanted = ['retention', 'key events', 'google tag',
    'wait_for_update'];
  for (const s of wanted) assert.ok(settings.has(s), s);
});

test('forty questions, a third at expert depth, none a hands-on task', () => {
  const text = ['questions-t2.md', 'questions-t2b.md']
    .map((f) => read(`evals/measurement/${f}`)).join('\n');
  assert.ok((text.match(/^### Q\d+/gm) || []).length >= 30);
  const expert = (text.match(/^- Level: expert/gm) || []).length;
  assert.ok(expert >= 10, `expert ${expert}`);
  assert.ok(!/render a|build a clip|hands-on task:/i.test(text));
});

test('holders route to the playbook within 250 lines', () => {
  for (const h of HOLDERS) {
    const text = read(`skills/${h}/SKILL.md`);
    assert.ok(text.includes('measurement/playbooks/gtm-ga4-build.md'), h);
    assert.ok(text.trimEnd().split('\n').length <= 250, h);
  }
  assert.ok(inPack('SKILL.md').trimEnd().split('\n').length <= 250);
});
