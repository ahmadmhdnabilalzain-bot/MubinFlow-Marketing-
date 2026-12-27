// Which words count as the refused ones handed in again: the same letters
// and every number. Spaces, case and a sentence mark at a word's end do not
// count; anything beside or inside a number does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bare } from './lib/same-words.mjs';

const same = (a, b) => bare([{ ar: a }]) === bare([{ ar: b }]);

test('spaces, case and a mark at a word\'s end change nothing', () => {
  for (const [a, b] of [['Line A.', 'Line A. '], ['Line A.', 'line a'],
    ['UAE number one', 'UAE, number one!'], ['خصم اليوم.', 'خصم اليوم .'],
    ['خصم ١٥ اليوم', 'خصم 15 اليوم'],
    ['خصم 15.', 'خصم 15'], ['at 9.', 'at 9']]) {
    assert.ok(same(a, b), `${a} | ${b}`);
  }
});

test('a changed figure, amount, symbol or vowel is other words', () => {
  for (const [a, b] of [['خصم 1.5 بالمئة', 'خصم 15 بالمئة'], ['50%', '50'],
    ['-10', '10'], ['2,500', '25,00'], ['+971', '971'], ['AED 5', '$ 5'],
    ['10-20', '1020'], ['2 030', '2030'], ['9:30', '930'], ['1/2', '12'],
    ['٥٠٪', '50'], ['١.٥', '15'], ['well-made', 'wellmade'],
    ['10 - 12', '1012'], ['10 : 30', '1030'],
    ['عَلَم', 'علم']]) {
    assert.ok(!same(a, b), `${a} | ${b}`);
  }
});
