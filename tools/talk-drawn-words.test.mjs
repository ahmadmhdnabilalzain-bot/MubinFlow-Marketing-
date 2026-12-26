// A ruling or a yes holds at least one drawn letter or digit.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { haveOf, ruleOf } from './lib/talks.mjs';

const EMPTY = ['...', '\u3164\u115F\u1160', '\uFFA0\u2800', '\u200B . '];

test('marks and fillers are no ruling and no yes', () => {
  for (const words of EMPTY) {
    assert.equal(ruleOf({ stands: true, words }), null);
    assert.equal(haveOf({ confirmed: true, words }).words, '');
  }
});

test('a letter or a digit is words', () => {
  for (const words of ['1', 'ok', 'تم']) {
    assert.equal(ruleOf({ stands: true, words }).words, words);
  }
});
