// A ruling lets the work stand and one side never says it has it: the step
// must hold, on every row, whichever side withholds. Each probe says what
// its step did (`step` in talk-probes/plant.mjs); one that cannot fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { unhadFault } from './lib/talk-unhad-verdict.mjs';

const queue = rows();
const faults = [];
const all = Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    const both = await planted(id, 'unhad0');
    for (const mode of ['unhad1', 'unhad2']) {
      const why = unhadFault(both, await planted(id, mode));
      if (why) faults.push(`${id} ${mode}: ${why}`);
    }
  }
}));

test('no step goes on where a side never confirms the ruling', async () => {
  await all;
  assert.deepEqual(faults.sort(), []);
});
