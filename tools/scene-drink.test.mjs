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

test('review-scene: a denial takes the words that describe its drink', () => {
  for (const s of ['no whisky tumbler on the desk', 'no crystal decanter',
    'no sign of wine or beer', 'no empty wine glasses',
    'no people drinking beer', 'no alcohol, wine, beer or cocktails',
    'without any wine, champagne or spirits']) {
    assert.equal(drinkFault(s), null, s);
  }
});

test('review-scene: the denial stops where another clause starts', () => {
  for (const [s, word] of [
    ['no wine, but a tumbler of juice stands by', 'tumbler'],
    ['no logo, a glass of wine on the table', 'wine'],
    ['no smoking, a cocktail in hand', 'cocktail'],
    ['no wine but a whisky beside it', 'whisky'],
    ['no text, wine on the table', 'wine']]) {
    assert.equal(drinkFault(s), word, s);
  }
});
