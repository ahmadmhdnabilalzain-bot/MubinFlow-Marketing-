// The expansion's task carries the owner's words for the opening's
// moments whole, and nothing about them when the owner said none.
import assert from 'node:assert/strict';
import test from 'node:test';
import { expandShared } from './lib/concept-expand.mjs';

const WORDS = `the shop front lights up one window at a time, ${
  'and then the next one along, '.repeat(30)}until it is all lit`;
const concept = { id: 'card-a', screenIds: [] };
const order = (changes) => ({ ownerPick: { card: { id: 'card-a',
  fixes: {} } }, amendments: [{ changes }] });
const task = (changes) => expandShared(order(changes), concept, {}, {});

test('a moment reaches the expansion whole', () => {
  assert.ok(task([{ kind: 'opening', action: 'change', name: 'press',
    to: WORDS }]).includes(JSON.stringify({ press: WORDS })));
  assert.doesNotMatch(task([]), /opening moments/);
});
