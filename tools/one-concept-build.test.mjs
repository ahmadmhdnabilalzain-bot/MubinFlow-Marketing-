// The card path past the concept (LEDGER 4yg): a document with
// `cardPick` holds one concept and goes on as a pick from five does.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  approvedCount, conceptSetFaults, pickedIdOf, withCardPick,
} from './lib/concept-set.mjs';
import { nextStep } from './lib/brand-source.mjs';
import { heldNeeds } from './lib/order-wiring.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { cardPickProblems } from './lib/card-pick.mjs';

const CARD = { ownerPick: { ids: ['card-a'], by: 'owner', words: 'yes',
  at: '2026-12-21T00:00:00Z', card: { id: 'card-a' } }, client: 'c',
orderId: 'o1', job: 'agency-only', brand: { kind: 'existing' } };
const doc = (...ids) => ({ cardPick: { id: ids[0] },
  concepts: ids.map((id) => ({ id })) });

test('five concepts without a card, the one picked card with one', () => {
  assert.equal(approvedCount({}), 5);
  assert.equal(approvedCount(CARD), 1);
  assert.equal(pickedIdOf(CARD), 'card-a');
  assert.equal(pickedIdOf({}), null);
});

test('the card pick is the order\'s pick, recorded once', () => {
  const o = withCardPick(CARD);
  assert.equal(o.picks.length, 1);
  assert.equal(o.picks[0].pick, 'card-a');
  assert.deepEqual(o.picks[0].order, ['card-a']);
  assert.equal(o.picks[0].by.role, 'owner');
  assert.equal(o.shown.at(-1).picked, 'card-a');
  assert.deepEqual(withCardPick(o), o);
  assert.deepEqual(withCardPick({ job: 'client' }), { job: 'client' });
});

test('a different concept never passes as the card', () => {
  assert.deepEqual(conceptSetFaults(CARD, doc('card-a')), []);
  assert.match(conceptSetFaults(CARD, doc('card-b'))[0], /card-a/);
  assert.match(conceptSetFaults(CARD, doc('card-a', 'card-b'))[0],
    /card-a/);
  assert.match(conceptSetFaults(CARD, { concepts: [{ id: 'card-a' }] })[0],
    /cardPick/);
  assert.match(conceptSetFaults({}, doc('card-a'))[0], /no card/);
  assert.deepEqual(conceptSetFaults({}, { concepts: [] }), []);
});

test('the card picture is the preview: no preview step, none needed',
  () => {
    const made = [{ artifact: 'council-record' },
      { artifact: 'website-concept' }];
    const at = (o, signed) => nextStep({ ...o, records: made, signed },
      true, () => null).step;
    assert.equal(at(CARD, []), 'website-concept');
    assert.equal(at(CARD, ['website-concept']), 'website-concept-pictures');
    const five = { ...CARD, ownerPick: undefined };
    assert.equal(at(five, []), 'concept-preview');
    assert.equal(at(five, ['website-concept']), 'concept-preview');
    const row = { needs: [{ artifact: 'website-concept' },
      { artifact: 'concept-preview' }] };
    assert.deepEqual(heldNeeds(row, CARD), ['website-concept']);
    assert.deepEqual(heldNeeds(row, five),
      ['website-concept', 'concept-preview']);
  });

test('a maker builds the card or nothing, never the first concept', () => {
  const order = { ...CARD, records: [{ artifact: 'website-concept',
    files: ['x'] }] };
  const read = (ids) => () => ({ body: { landingConcepts: ids.map(
    (id) => ({ id })) } });
  assert.equal(conceptOf(order, read(['card-a'])).id, 'card-a');
  assert.equal(conceptOf(order, read(['card-b'])), undefined);
});

test('a card is not picked again over another pick or signed concept',
  () => {
    const ask = (order, id) => cardPickProblems(order, '/nonexistent/o.json',
      { ids: [id], words: 'x' }, 'owner').join(' ');
    assert.match(ask(withCardPick(CARD), 'card-b'), /already picked/);
    assert.match(ask({ ...CARD, signed: ['website-concept'] }, 'card-b'),
      /already picked/);
    assert.doesNotMatch(ask(withCardPick(CARD), 'card-a'), /already picked/);
  });
