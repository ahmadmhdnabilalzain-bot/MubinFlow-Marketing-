// The good second run: the held talk is released, the side that had not
// confirmed the ruling does so, the same command runs once more, and the
// step goes on with nothing made.
// UNFINISHED: a row whose probe keeps its talks in memory, or whose stand-ins
// cannot do the ruled work anew, fails here without showing a code fault.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { lateFault } from './lib/talk-unhad-verdict.mjs';
import { NEVER_GOES_ON, NO_SECOND_RUN } from './lib/talk-exceptions.mjs';

const queue = rows().filter((id) => !(id in NEVER_GOES_ON)
  && !(id in NO_SECOND_RUN));
const faults = [];
const all = Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    for (const mode of ['late1', 'late2']) {
      const why = lateFault(await planted(id, mode));
      if (why) faults.push(`${id} ${mode}: ${why}`);
    }
  }
}));

test('once the confirmation comes, the same command goes on', async () => {
  await all;
  assert.deepEqual(faults.sort(), []);
});
