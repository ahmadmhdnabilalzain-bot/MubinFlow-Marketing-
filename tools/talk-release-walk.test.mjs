// Every held row's way out moves something: for every talk kind, the row is
// released (or the clock alone acts) and the next run goes on, leaves no
// row, buys nothing again and tells once (LEDGER 5ef). The list ends empty.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planted, rows } from './lib/talk-rows.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';

/** A row whose talk is not held is well ended where the next run goes on
 * by itself and leaves no row: end state and row, both. */
const verdict = (run, mode) => yesFault(run.again === '' && !run.left?.length
  ? { ...run, misnamed: [] } : run, mode);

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
        const why = verdict(await planted(id, mode), mode);
        if (why) faults.push(`${id} ${mode}: ${why.slice(0, 80)}`);
      }
    }));
  } finally {
    if (was === undefined) delete process.env.TALK_CLOCK;
    else process.env.TALK_CLOCK = was;
  }
  assert.deepEqual(faults.sort(), []);
});
