// The counting of talk calls: which call belongs to which turn.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { callsByTurn, extraCalls } from './lib/talk-count.mjs';
import { counted } from './talk-probes/calls.mjs';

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
  assert.deepEqual(callsByTurn(stream(t, [2, 0]), t)
    .map((c) => c?.length ?? null), [null, 2, 0]);
});

test('a call another talk recorded first is not counted again', () => {
  const t = talk('ask', 'answer');
  const other = { ...talk('ask', 'ruling'), id: 'o' };
  const events = [moveOf(t, 1, true), moveOf(other, 1, true), call,
    moveOf(other, 2), call, moveOf(t, 2)];
  assert.equal(callsByTurn(events, t)[1].length, 1);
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
  const got = extraCalls(events, { confirmed: good, third: far },
    { had: 2, opensAlways: true, rounds: 3 });
  assert.deepEqual([got.all.length, got.round.length, got.most.length],
    [0, 4, 8]);
});

test('a talk prompt is told apart from a pack using its words', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'count-'));
  const was = process.env.TALK_DIR;
  process.env.TALK_DIR = dir;
  const ask = counted(() => 'ok');
  ask({ system: 'the Lead did not agree. Say in one line what is made' });
  ask({ task: 'Rule on this talk: the two did not agree.' });
  ask({ system: 'Answer: {"settled":true|false,"words":"x"}' });
  if (was === undefined) delete process.env.TALK_DIR;
  else process.env.TALK_DIR = was;
  const got = fs.readFileSync(path.join(dir, 'calls.jsonl'), 'utf8')
    .trim().split('\n').map((l) => JSON.parse(l).talk);
  assert.deepEqual(got, [false, true, true]);
});
