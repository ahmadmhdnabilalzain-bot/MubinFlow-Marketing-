// The one check of a turn's parts: a vague turn lacks them, a whole one
// does not, and an empty or wished-for value counts as missing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTENT, lineHoles, linesAsk, pointsOf }
  from './lib/talk-content.mjs';

const kinds = Object.keys(CONTENT.kinds);
const ids = (kind) => [...pointsOf(kind), ...CONTENT.kinds[kind].each
  ?.points ?? []];
/** A whole turn of `kind`: a list point says why it has none. */
const full = (kind, value = 'the handle on page two is bent left') =>
  ids(kind).map((p) => `${p.id}: ${p.as ? 'None: nothing on the piece'
    : value}`).join('\n');

const EVERY = ['answer', 'approval', 'blocked', 'change', 'decision',
  'disagree', 'matter', 'question', 'task', 'work'];

test('a vague turn is refused, of every kind', () => {
  assert.deepEqual([...kinds].sort(), EVERY);
  for (const kind of kinds) {
    assert.ok(lineHoles(kind, 'Make it more luxurious.').length, kind);
    assert.ok(lineHoles(kind, '').length, kind);
  }
});

test('a whole turn of every kind passes, as asked', () => {
  assert.deepEqual([...kinds].sort(), EVERY);
  for (const kind of kinds) {
    assert.deepEqual(lineHoles(kind, full(kind)), [], kind);
    for (const p of ids(kind)) {
      assert.match(linesAsk(kind), new RegExp(`\\n${p.id}: `), kind);
    }
  }
});

test('an empty or wished-for part is a missing part, and is named', () => {
  for (const value of ['', 'n/a', 'same', 'more luxurious',
    'make it look premium']) {
    const bad = full('change').replace(/^becomes: .*$/m, `becomes: ${value}`);
    const got = lineHoles('change', bad);
    assert.equal(got.length, 1, value);
    assert.match(got[0], /line "becomes:"/);
  }
});

test('a value may run over lines; a second entry is checked too', () => {
  const two = `${full('change')}\nwhere:\nthe header,\nleft side\n`
    + 'wrong: better';
  // its `where` runs over two lines and counts; `wrong` is only a wish
  assert.deepEqual(lineHoles('change', two).map((h) => /"(\w+):"/
    .exec(h)[1]), ['wrong', 'becomes', 'how', 'stays']);
});

test('a condition without its own parts is refused', () => {
  const open = full('approval').replace(/^conditions: .*$/m,
    'conditions: fix the header');
  assert.ok(lineHoles('approval', open).length >= 3);
});

test('a second entry that leaves a line out is refused', () => {
  const got = lineHoles('change', `${full('change')}\nwhere: page four\n`
    + 'wrong: the price is missing');
  assert.deepEqual(got.map((h) => /"(\w+):"/.exec(h)[1]),
    ['becomes', 'how', 'stays']);
});
