// The card writer's door shape: the rules in force and its passages ride,
// the whole guides do not, and the gates still stop a broken card.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardKnowledge, cardWriteCall, isCardWrite, writerSystem }
  from './lib/card-write.mjs';
import { gateCards, seatsOf } from './lib/concept-cards.mjs';
import { madeOrder } from './lib/made-order.mjs';
import { withKnowledge, withPassages } from './lib/model-door.mjs';

const seat = seatsOf({})[0];
const shape = { system: writerSystem(seat), files: [], guides: [] };
const full = { prefix: 'G'.repeat(400000), tail: 'guide', guides: 'guide',
  passageBlock: 'the chosen passage', shared: false, checks: [] };

test('only a card writer\'s own words take this door', () => {
  assert.ok(isCardWrite(shape));
  assert.equal(isCardWrite({ ...shape, system: 'a writer' }), false);
  assert.equal(isCardWrite({ ...shape, files: ['x.png'] }), false);
  assert.equal(cardWriteCall({ provider: 'openai', cardWrite: shape }), null);
});

test('the rules in force and the passages ride; the guides do not', () => {
  const k = cardKnowledge(full);
  const system = withKnowledge(shape.system, k, '');
  assert.match(system, /^# Rules in force/);
  assert.ok(!system.includes('GGGG') && system.length < 200000,
    `${system.length}`);
  assert.equal(withPassages('the sheet', k),
    'the chosen passage\n\nthe sheet');
});

test('planted: a card that breaks a fact is still dropped', () => {
  const card = { id: 'card-x', idea: 'a', firstScreen: 'b', look: 'c',
    headline: 'MubinFlow Ltd, licence 12345', lead: 'd', motion: 'e',
    suits: 'film', sectorPattern: 'f' };
  const got = gateCards(madeOrder().order, [card]);
  assert.equal(got.kept.length, 0);
  assert.ok(got.dropped[0].faults.length > 0);
});
