// A ruling lets the work stand and one side never says it has it: the step
// must hold, on every row, whichever side withholds. The same command run
// once more must hold again with nothing made. Each probe says what its
// step did (`step` in talk-probes/plant.mjs); one that cannot fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { unhadFault } from './lib/talk-unhad-verdict.mjs';
import { NEVER_GOES_ON, NO_SECOND_RUN } from './lib/talk-exceptions.mjs';

const queue = rows();
const faults = [];
const all = Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    const both = await planted(id, 'unhad0');
    for (const mode of ['unhad1', 'unhad2']) {
      const why = unhadFault(both, await planted(id, mode),
        { never: id in NEVER_GOES_ON, once: id in NO_SECOND_RUN });
      if (why) faults.push(`${id} ${mode}: ${why}`);
    }
  }
}));

test('every row listed as an exception is a row', () => {
  const all = rows();
  assert.deepEqual(Object.keys({ ...NEVER_GOES_ON, ...NO_SECOND_RUN })
    .filter((id) => !all.includes(id)), []);
});

test('no step goes on where a side never confirms the ruling', async () => {
  await all;
  assert.deepEqual(faults.sort(), []);
});
