// A run that stops as a side is asked for its yes is taken up by the same
// command: the yes comes, the step goes on, and nothing is paid for twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { stopFault } from './lib/talk-unhad-verdict.mjs';
import { NEVER_GOES_ON, NO_SECOND_RUN } from './lib/talk-exceptions.mjs';

const queue = rows().filter((id) => !(id in NEVER_GOES_ON)
  && !(id in NO_SECOND_RUN));
const faults = [];
const all = Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    for (const mode of ['stop1', 'stop2']) {
      const why = stopFault(await planted(id, mode));
      if (why) faults.push(`${id} ${mode}: ${why}`);
    }
  }
}));

test('a stopped run is taken up and paid for once', async () => {
  await all;
  assert.deepEqual(faults.sort(), []);
});
