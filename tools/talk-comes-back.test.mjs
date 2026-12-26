// A side that said nothing is asked again by the clock, with no release:
// the same command, after the come-back time, goes on and makes nothing.
// TALK_SWEEP=<file>#<export> names the sweep that opens a due row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';
import { NEVER_GOES_ON, NO_SECOND_RUN, OWES }
  from './lib/talk-exceptions.mjs';

test('a silent side comes back by itself on every kind', async () => {
  const queue = rows().filter((id) => !(id in NEVER_GOES_ON)
    && !(id in NO_SECOND_RUN));
  const faults = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const id = queue.shift();
      for (const mode of ['quiet1', 'quiet2']) {
        const why = yesFault(await planted(id, mode), mode,
          OWES[id]);
        if (why) faults.push(`${id} ${mode}: ${why}`);
      }
    }
  }));
  assert.deepEqual(faults.sort(), []);
});
