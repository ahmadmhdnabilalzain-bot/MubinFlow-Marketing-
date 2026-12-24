// The card path's place in the website flow (LEDGER 4yg, 4lc): which
// orders take it, what comes next, and that old orders keep the old path.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_STEPS, cardNext, cardNeeds, onCardPath }
  from './lib/card-path.mjs';
import { nextStep } from './lib/brand-source.mjs';
import { heldNeeds } from './lib/order-wiring.mjs';
import { chainProblems } from './lib/step-loop.mjs';
import { stateOf } from './lib/website-state.mjs';

const brand = { kind: 'existing' };
const paid = { orderId: 'o1', payments: [{ order: 'o1', paid: true }] };
const base = (x = {}) => ({ brand, conceptPath: 'cards', ...paid,
  signed: ['client-brief'], records: [], ...x });
const rec = (artifact) => ({ artifact });
const through = (...steps) => base({
  signed: ['client-brief', ...steps], records: steps.map(rec) });

test('only an order marked for cards takes the card path', () => {
  assert.equal(onCardPath(base()), true);
  assert.equal(onCardPath({ brand, signed: [], records: [] }), false);
});

test('an unmarked order still starts at the council', () => {
  const old = { brand, signed: ['client-brief'], records: [] };
  assert.equal(nextStep(old).step, 'council-record');
});

test('a marked order goes cards, pictures, pick, concept, visuals', () => {
  assert.equal(nextStep(base()).step, 'concept-cards');
  assert.equal(nextStep(through('concept-cards')).step, 'card-preview');
  const shown = through('concept-cards', 'card-preview');
  assert.equal(cardNext(shown).step, 'pick');
  const picked = { ...shown, picks: [{ pick: 'card-a' }] };
  assert.equal(cardNext(picked).step, 'website-concept');
  const expanded = { ...through('concept-cards', 'card-preview',
    'website-concept'), picks: [{ pick: 'card-a' }] };
  assert.equal(cardNext(expanded).step, 'website-concept-pictures');
  const pictured = { ...expanded, signed: [...expanded.signed,
    'website-concept-pictures'] };
  assert.equal(cardNext(pictured).step, 'website-visuals');
});

test('payment comes before any card call', () => {
  const unpaid = base({ payments: [], intake: {}, readBack: {
    status: 'confirmed' } });
  assert.equal(stateOf(unpaid).step, 'brief-confirm');
  assert.notEqual(stateOf(unpaid).step, 'concept-cards');
});

test('state names the pick as the client step', () => {
  const s = stateOf(through('concept-cards', 'card-preview'));
  assert.equal(s.step, 'pick');
  assert.deepEqual(s.ahead[0], 'website-concept');
});

test('the pictures step stays; only council and preview drop', () => {
  const needs = ['client-brief', 'council-record', 'concept-preview',
    'website-concept-pictures'];
  assert.deepEqual(cardNeeds(needs),
    ['client-brief', 'website-concept-pictures']);
  const row = { needs: [{ artifact: 'website-concept-pictures' }] };
  assert.deepEqual(heldNeeds(row, base()), ['website-concept-pictures']);
});

test('no council is asked of a card order downstream', () => {
  assert.deepEqual(chainProblems('website-visuals', ['client-brief'],
    'new', true), []);
  assert.equal(chainProblems('website-visuals', ['client-brief']).length, 1);
});

// 5bu: after the pick the agents go on alone, whatever way the card moves
test('no motion question stands between the pick and the build', () => {
  for (const kind of ['live-3d', 'film', 'made-3d']) {
    const order = { cards: true, picks: [{ pick: 'x' }], payments: [],
      records: [], ownerPick: { card: { id: 'x' } },
      motion: { motion: kind, from: 'pick' }, signed: [...CARD_STEPS] };
    const walked = [];
    while (walked.at(-1) !== 'website-build' && walked.length < 12) {
      walked.push(cardNext(order).step);
      order.signed.push(walked.at(-1));
    }
    assert.equal(walked.at(-1), 'website-build', kind);
    assert.ok(!walked.includes('website-motion-choice'), walked.join(' '));
  }
});
