// Which words, handed in again, are the refused ones and which are new: the
// same letters and every number. Spaces, case and a mark that ends a word or
// a sentence do not count; a mark between two figures or before one does,
// and so do %, currency, every other sign and every vowel mark.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bare } from './lib/same-words.mjs';

const TABLE = [
  ['Line A.', 'Line A. ', 'refused'], ['Line A.', 'line a', 'refused'],
  ['UAE number one', 'UAE, number one!', 'refused'],
  ['خصم اليوم.', 'خصم اليوم .', 'refused'],
  ['خصم ١٥ اليوم', 'خصم 15 اليوم', 'refused'],
  ['Only AED 50!', 'Only AED 50', 'refused'], ['at 9.', 'at 9', 'refused'],
  ['خصم 15.', 'خصم 15', 'refused'], ['5 .', '5', 'refused'],
  ['خصم 1.5 بالمئة', 'خصم 15 بالمئة', 'new'], ['50%', '50', 'new'],
  ['-10', '10', 'new'], ['+10', '10', 'new'], ['2,500', '25,00', 'new'],
  ['+971', '971', 'new'], ['AED 5', '$ 5', 'new'], ['AED 5', '5', 'new'],
  ['10-20', '1020', 'new'], ['10 - 12', '1012', 'new'],
  ['10 : 30', '1030', 'new'], ['2 030', '2030', 'new'],
  ['9:30', '930', 'new'], ['1/2', '12', 'new'], ['٥٠٪', '50', 'new'],
  ['١.٥', '15', 'new'], ['well-made', 'wellmade', 'new'],
  ['عَلَم', 'علم', 'new'], ['Pizza 12"', 'Pizza 12', 'new'],
  ["5'", '5', 'new'], ['say "yes"', 'say "yes', 'refused'],
];

test('each pair is the refused words again, or new words', () => {
  const got = TABLE.map(([a, b]) => [a, b,
    bare([{ ar: a }]) === bare([{ ar: b }]) ? 'refused' : 'new']);
  assert.deepEqual(got, TABLE);
});
