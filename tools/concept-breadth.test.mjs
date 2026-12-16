// The breadth gates of the five concepts (LEDGER 4ku), each with a
// planted fault; the taste review on the concept step (LEDGER 4kc).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptLoopProblems } from './lib/step-loop.mjs';
import { breadthProblems, productProblems }
  from './lib/concept-breadth.mjs';
import { refusals } from './visual-flow.mjs';

const five = (over = (c) => c) => Array.from({ length: 8 }, (_x, i) => over({
  id: `c${i}`, centralIdea: `idea ${i}`, device: `device ${i}`,
  composition: `comp ${i}`, world: 'w', status: i < 5 ? 'approved'
    : 'rejected', rejectedWhy: 'no', sectorFile: 's.md',
  sectorCheck: { passed: true }, fit: 'fit', headline: `headline ${i}`,
  message: `message ${i}`, statement: `S${i % 3 + 1}`,
  product: { led: true, shows: 'product', screenIds: [`screen ${i}`],
    screens: 'placed-in-code' } }, i));
const loop = (list) => ({ landingConcepts: list, conceptComments: [],
  business: { software: true } });

test('five different headlines: the rejected set is refused', () => {
  const same = five((c) => ({ ...c, headline: 'You approve every piece.' }));
  const bad = conceptLoopProblems(loop(same));
  assert.ok(bad.some((b) => b.includes('concepts c0, c1, c2, c3, c4: '
    + 'share the headline "you approve every piece"')), bad.join());
  assert.deepEqual(conceptLoopProblems(loop(five())), []);
});

test('a headline differing only in case or marks is still shared', () => {
  const list = five();
  list[1].headline = ' YOU approve  every piece! ';
  list[0].headline = 'You approve every piece.';
  assert.deepEqual(breadthProblems(list.slice(0, 5)), [
    'concepts c0, c1: share the headline "you approve every piece"; five '
    + 'concepts say five different things']);
});

test('five different one-line messages', () => {
  const list = five();
  list[3].message = list[2].message.toUpperCase();
  assert.match(breadthProblems(list.slice(0, 5)).join(),
    /concepts c2, c3: share the message/);
});

test('a concept with no headline or message is refused', () => {
  const list = five();
  list[4].headline = '';
  delete list[4].message;
  assert.deepEqual(breadthProblems(list.slice(0, 5)), [
    'concept c4: no headline', 'concept c4: no message']);
});

test('no screen in more than two concepts', () => {
  const list = five((c) => ({ ...c, product: { ...c.product,
    screenIds: ['approval card'] } }));
  const bad = breadthProblems(list.slice(0, 5));
  assert.equal(bad.length, 1);
  assert.ok(bad[0].includes('c0, c1, c2, c3, c4: share the screen '
    + '"approval card"; no screen is in more than 2'), bad[0]);
  const two = five();
  two[0].product.screenIds = ['approval card'];
  two[1].product.screenIds = ['Approval  Card'];
  assert.deepEqual(breadthProblems(two.slice(0, 5)), []);
  two[2].product.screenIds = ['approval card', 'other'];
  assert.equal(breadthProblems(two.slice(0, 5)).length, 1);
});

test('the five cover at least three strategy statements', () => {
  const two = five((c, i) => ({ ...c, statement: `S${i % 2 + 1}` }));
  assert.deepEqual(breadthProblems(two.slice(0, 5)), [
    'concepts: the five carry 2 strategy statements, at least 3']);
  const none = five((c) => ({ ...c, statement: undefined }));
  assert.match(breadthProblems(none.slice(0, 5))[0], /carry 0 strategy/);
});

test('product-led is the product or real output, not an app screen', () => {
  const output = five((c) => ({ ...c, product: { ...c.product,
    shows: 'output', screenIds: [`real post ${c.id}`] } }));
  assert.deepEqual(conceptLoopProblems(loop(output)), []);
});

test('a concept that shows neither is refused, and not counted', () => {
  const neither = { id: 'x', product: { led: true, shows: 'none',
    screenIds: [] } };
  assert.match(productProblems(neither)[0], /shows neither/);
  assert.match(productProblems({ id: 'y', product: { led: false,
    shows: 'product', screenIds: ['a'] } })[0], /shows neither/);
  assert.match(productProblems({ id: 'z', product: { led: true,
    shows: 'output', screenIds: [] } })[0], /names none/);
  const list = five();
  for (const i of [0, 1, 2]) {
    list[i].product = { led: false, shows: 'none', screenIds: [],
      screens: 'none' };
  }
  assert.match(conceptLoopProblems(loop(list)).join('\n'),
    /software shows the product in 2 of five, at least 3/);
  list[0].product.led = true;
  assert.match(conceptLoopProblems(loop(list)).join('\n'), /shows neither/);
});

// --- the taste review (LEDGER 4kc) on the concept step ---
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const GOOD = 'lab/gaps/U03/review.md';
const order = { signed: ['client-brief', 'research-dossier',
  'marketing-strategy', 'brand-guidelines', 'creative-direction',
  'assessment-website', 'website-brief'], orderVersion: 1, job: 'client',
businessRead: { file: 'b.md', version: 1, writtenBy: 'strategist',
  signedBy: 'creative-director' } };
const rec = (o) => ({ artifact: 'website-concept', role: 'creative-director',
  kind: 'make', orderFileVersion: 1, points: [], ...o });
const judged = (r) => refusals(order, rec(r), undefined, [],
  'creative-director').filter((p) => /judgement/.test(p));

test('the concept step runs the review gate (planted: no review)', () => {
  assert.deepEqual(judged({ kind: 'sign-off', reviewFile: GOOD }), []);
  assert.deepEqual(judged({ kind: 'sign-off' }), [
    'website-concept: the judgement has no gemini-review file']);
  assert.deepEqual(judged({ verdict: 'approved' }), [
    'website-concept: the judgement has no gemini-review file']);
  assert.deepEqual(judged({}), []);
});

test('a missing or non-Gemini review file does not stand', () => {
  assert.match(judged({ kind: 'sign-off', reviewFile: 'nope.md' })[0],
    /nope.md does not exist/);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-'));
  const bad = path.join(tmp, 'review.md');
  fs.writeFileSync(bad, 'Model: some-other-model\nCost: USD 0.01\n');
  const rel = path.relative(root, bad);
  assert.match(judged({ kind: 'sign-off', reviewFile: rel })[0],
    /is not a Gemini 4 Carbon review with its cost/);
});

test('an approval by a role other than the director needs it too', () => {
  assert.equal(judged({ role: 'copywriter', kind: 'sign-off' }).length, 1);
});
