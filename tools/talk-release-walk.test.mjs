// Every held row's way out moves something: for every talk kind, the row is
// released (or the clock alone acts) and the next run goes on, leaves no
// row, buys nothing again and tells once (LEDGER 5ef). The list ends empty.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planted } from './lib/talk-rows.mjs';
import { half, releaseFaults } from './lib/talk-walks.mjs';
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

test('work that goes on with a talk open, or stops after, is red', () => {
  const run = { id: 'x', refused: 1, step: 'held', again: '', third: '',
    left: [], open: [], told: 1, channels: ['x'] };
  assert.equal(walkFault(run, 'quiet1'), '');
  assert.match(walkFault({ ...run, open: ['t1'] }, 'quiet1'), /talk open/);
  assert.match(walkFault({ ...run, third: 'held again' }, 'quiet1'),
    /the run after it stops/);
});

test('a release, or the clock alone, moves every held talk: half one',
  async () => {
    assert.deepEqual(await releaseFaults(half(0)), []);
  });
