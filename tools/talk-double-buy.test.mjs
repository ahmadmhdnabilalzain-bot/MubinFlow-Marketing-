// The count of what a rerun buys again turns red on a double buy: the kept
// answers are taken away between the runs (LEDGER 5ef).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planted } from './lib/talk-rows.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';

test('kept answers lost between the runs is a double buy', async () => {
  const run = async () => yesFault(await planted('cards-drop', 'stop1'),
    'stop1');
  assert.equal(await run(), '');
  process.env.TALK_DOUBLE = '1';
  try {
    assert.match(await run(), /made on the late yes/);
  } finally {
    delete process.env.TALK_DOUBLE;
  }
});
