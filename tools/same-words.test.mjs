// Which words count as the refused ones handed in again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bare } from './lib/same-words.mjs';

const same = (a, b) => bare(JSON.stringify([a])) === bare(JSON.stringify([b]));

test('spaces, case and punctuation alone change nothing', () => {
  for (const [a, b] of [['Line A.', 'Line A. '], ['Line A.', 'line a'],
    ['UAE number one', 'UAE, number one!'], ['خصم اليوم.', 'خصم اليوم .']]) {
    assert.ok(same(a, b), `${a} | ${b}`);
  }
});

test('a changed figure, amount or vowel is other words', () => {
  for (const [a, b] of [['خصم 1.5 بالمئة', 'خصم 15 بالمئة'], ['50%', '50'],
    ['-10', '10'], ['2,500', '25,00'], ['+971', '971'], ['AED 5', '$ 5'],
    ['10-20', '1020'], ['2 030', '2030'], ['عَلَم', 'علم']]) {
    assert.ok(!same(a, b), `${a} | ${b}`);
  }
});
