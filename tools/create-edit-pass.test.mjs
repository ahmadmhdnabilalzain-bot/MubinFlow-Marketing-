import test from 'node:test';
import assert from 'node:assert/strict';
import { createTask, CREATE_SYSTEM, HARD_RULES } from './lib/create-pass.mjs';
import { editTask, ideaKept } from './lib/edit-pass.mjs';
import { NAMES_NOTE, DESIGN_NOTE } from './lib/make-concept.mjs';
import { SIGNED_NOTE } from './lib/concept-signed.mjs';

const VISION = 'We are the most advanced software company in the world.';
const LEADERS = 'LEADERS-STANDARD: one claim, one proof, one centrepiece.';
const mk = () => createTask({ vision: VISION, leaders: LEADERS,
  study: 'STUDY-X', brief: 'BRIEF-X', n: 5 });

test('4qo: the creative task opens with the vision, verbatim', () => {
  const t = mk();
  assert.ok(t.indexOf(VISION) >= 0);
  assert.ok(t.indexOf(VISION) < t.indexOf(LEADERS));
  assert.ok(t.indexOf(VISION) < t.indexOf('STUDY-X'));
  assert.ok(t.indexOf(VISION) < t.indexOf('BRIEF-X'));
});

test('4qo: the creative task carries the leaders standard', () => {
  assert.ok(mk().includes(LEADERS));
  assert.match(CREATE_SYSTEM, /beside the world's leading companies/);
});

test('4qo: the creative task holds only the 3 hard rules', () => {
  const t = mk();
  assert.equal(HARD_RULES.length, 3);
  for (const r of HARD_RULES) assert.ok(t.includes(r));
  for (const n of [NAMES_NOTE, SIGNED_NOTE, DESIGN_NOTE]) {
    assert.ok(!t.includes(n.slice(0, 40)));
  }
  assert.ok(!/WCAG|corrections|#[0-9A-F]{6}/.test(t));
});

test('4qo: the creative task stays under its size cap', () => {
  assert.ok(mk().length < 4000);
});

test('4qo: the edit task carries every rule', () => {
  const rules = [NAMES_NOTE, SIGNED_NOTE, DESIGN_NOTE, 'STATUS-R'];
  const t = editTask({ concepts: [{ id: 'c1' }], rules, facts: { a: 1 } });
  for (const r of rules) assert.ok(t.includes(r));
  assert.match(t, /\{field, was, now, rule\}/);
});

test('4qo: ideaKept refuses a flattened headline', () => {
  const r = ideaKept({ headline: 'Business software for every UAE sector' },
    { headline: 'Live · MubinFlow for Insurance Brokers' });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /headline/);
});

test('4qo: ideaKept passes a light edit', () => {
  const before = { headline: 'Business software for every UAE sector',
    lead: 'One platform, eight products, built for UAE companies.' };
  const after = { headline: 'Business software for every UAE sector.',
    lead: 'One platform, eight products, built for UAE companies' };
  assert.equal(ideaKept(before, after).ok, true);
});
