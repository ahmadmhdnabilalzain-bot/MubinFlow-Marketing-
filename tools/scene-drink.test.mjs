// A "no" clears the drink it names and nothing after it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drinkFault } from './lib/scene-drink.mjs';

test('a denied drink, or a list of them, is no drink', () => {
  for (const s of ['a quiet table, no wine', 'no wine or beer on the table',
    'No alcohol, no wine glasses, no bar counter.',
    'without any cocktails, champagne or beer', 'never show a glass of wine',
    'no alcohol or wine anywhere']) {
    assert.equal(drinkFault(s), null, s);
  }
});

test('a drink named after an unrelated "no" is still found', () => {
  for (const [s, word] of [
    ['no faces and champagne on the table', 'champagne'],
    ['a room without guests with a bottle of wine', 'wine'],
    ['never dull: cocktails at dusk', 'cocktails']]) {
    assert.equal(drinkFault(s), word, s);
  }
});
