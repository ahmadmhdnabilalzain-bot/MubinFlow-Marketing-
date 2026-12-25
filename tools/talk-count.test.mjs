// The counting of talk calls: which call belongs to which turn.
import assert from 'node:assert/strict';
import test from 'node:test';
import { callsByTurn, extraCalls } from './lib/talk-count.mjs';

const turn = (kind, n) => ({ by: 'a', kind, at: `t${n}`, text: `w${n}` });
const talk = (...kinds) => ({ id: 'k', turns: kinds.map(turn) });
const call = { call: 1 };
const moveOf = (t, n, open) => ({ ...(open ? { open: true } : {}), id: t.id,
  turns: t.turns.slice(0, n).map((x) => [x.by, x.kind, x.at, x.text]) });

/** `after[i]`: the calls made before turn i + 1 of `t` is recorded. */
const stream = (t, after) => [call, moveOf(t, 1, true),
  ...after.flatMap((calls, i) => [...Array(calls).fill(call),
    moveOf(t, i + 2)])];

test('each turn gets the calls made since the move before it', () => {
  const t = talk('ask', 'answer', 'confirm');
  assert.deepEqual(callsByTurn(stream(t, [2, 0]), t), [null, 2, 0]);
});

test('a talk whose moves are not in the stream is not counted', () => {
  assert.equal(callsByTurn([call], talk('ask', 'answer')), null);
});

test('extra calls: all well, one round, the most', () => {
  const good = talk('ask', 'answer', 'confirm');
  const far = { ...talk('ask', 'answer', 'again', 'answer', 'again',
    'ruling', 'confirm', 'confirm'), id: 'f' };
  const events = [...stream(good, [1, 0]),
    ...stream(far, [1, 1, 3, 1, 1, 1, 1])];
  assert.deepEqual(extraCalls(events, { confirmed: good, third: far },
    { had: 2, opensAlways: true, rounds: 3 }),
  { all: 0, round: 4, most: 8, bare: [] });
});
