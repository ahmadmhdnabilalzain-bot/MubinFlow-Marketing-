// Every held row's way out moves something: for every talk kind, the row is
// released (or the clock alone acts) and the next run goes on, leaves no
// row, buys nothing again and tells once (LEDGER 5ef). The list ends empty.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planted, rows } from './lib/talk-rows.mjs';
import { walkFault } from './lib/talk-walk-verdict.mjs';

test('a kind that goes on for ever, with no end, is red', async () => {
  const was = process.env.TALK_CLOCK;
  process.env.TALK_CLOCK = '1';
  try {
    const run = await planted('forever', 'quiet1');
    assert.deepEqual([run.again, run.open], ['', ['forever']], run.error);
    assert.match(walkFault(run, 'quiet1'), /names no held talk/);
  } finally {
    if (was === undefined) delete process.env.TALK_CLOCK;
    else process.env.TALK_CLOCK = was;
  }
});

test('a run with no talk of its own is red, with nothing open', () => {
  const run = { id: 'x', refused: 1, step: 'held', again: '', third: '',
    left: [],
    open: [], told: 1, channels: [] };
  for (const channels of [[], ['another']]) {
    assert.match(walkFault({ ...run, channels }, 'quiet1'),
      /no talk of its own/);
  }
  assert.equal(walkFault({ ...run, channels: ['x'] }, 'quiet1'), '');
});

test('a release that orders work owes exactly its calls', () => {
  const run = { id: 'rule-read', refused: 1, released: 1, step: 'held',
    again: '', third: '', left: [], open: [], told: 0,
    channels: ['rule-read'] };
  assert.equal(walkFault({ ...run, remade: 3 }, 'late1'), '');
  for (const remade of [2, 4]) {
    assert.match(walkFault({ ...run, remade }, 'late1'), /owes 3 calls/);
  }
});

test('a release, or the clock alone, moves every held talk', async () => {
  const was = process.env.TALK_CLOCK;
  process.env.TALK_CLOCK = '1';
  const queue = rows().flatMap((id) => ['late1', 'late2', 'quiet1']
    .map((mode) => [id, mode]));
  const faults = [];
  try {
    await Promise.all([1, 2, 3].map(async () => {
      while (queue.length) {
        const [id, mode] = queue.shift();
        const why = walkFault(await planted(id, mode), mode);
        if (why) faults.push(`${id} ${mode}: ${why.slice(0, 80)}`);
      }
    }));
  } finally {
    if (was === undefined) delete process.env.TALK_CLOCK;
    else process.env.TALK_CLOCK = was;
  }
  assert.deepEqual(faults.sort(), []);
});
