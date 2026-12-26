// The missing yes comes: after a run that stopped as it was asked, or after
// the held talk is released. The same command goes on and makes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';
import { NEVER_GOES_ON, NO_SECOND_RUN, OWES }
  from './lib/talk-exceptions.mjs';

for (const kind of ['stop', 'late']) {
  test(`${kind}: the same command goes on and makes nothing`, async () => {
    const queue = rows().filter((id) => !(id in NEVER_GOES_ON)
      && !(id in NO_SECOND_RUN));
    const faults = [];
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const id = queue.shift();
        for (const mode of [`${kind}1`, `${kind}2`]) {
          const why = yesFault(await planted(id, mode), mode,
          OWES[id]);
          if (why) faults.push(`${id} ${mode}: ${why}`);
        }
      }
    }));
    assert.deepEqual(faults.sort(), []);
  });
}
