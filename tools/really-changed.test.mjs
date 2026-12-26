// One rule for "the work really changed" (LEDGER 5dp): spacing, key order,
// the way an Arabic letter is composed and how text is wrapped in JSON
// change nothing; a word, a mark or a number does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { changed, markOf } from './lib/really-changed.mjs';

const SAME = [
  ['Six loaves.', '  Six   loaves.\n'],
  [{ a: 'x y', b: 1 }, { b: 1, a: 'x  y ' }],
  [JSON.stringify({ en: 'Six.' }), JSON.stringify({ en: ' Six. \n' }, null, 2)],
  [['one', 'two'], ['one ', ' two']],
  ['\u0623', '\u0627\u0654'],
  ['Six.', 'Six.\u200B\uFEFF'],
];
const OTHER = [
  ['Six loaves.', 'Seven loaves.'],
  ['Six loaves.', 'Six loaves!'],
  ['now here', 'nowhere'],
  [{ a: 1 }, { a: 2 }],
  [['one', 'two'], ['two', 'one']],
  [6, '6'],
];

test('laid out otherwise is the same work', () => {
  for (const [a, b] of SAME) {
    assert.equal(changed(a, b), false, `${JSON.stringify([a, b])}`);
    assert.equal(markOf(a), markOf(b));
  }
});

test('another word, mark, order or number is new work', () => {
  for (const [a, b] of OTHER) {
    assert.equal(changed(a, b), true, `${JSON.stringify([a, b])}`);
  }
});

test('nothing at all is still a value', () => {
  assert.equal(changed(undefined, undefined), false);
  assert.equal(changed(undefined, ''), true);
});
