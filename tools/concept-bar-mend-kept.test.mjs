// Concepts reworked on a ruling stay reworked: where the judge's check of
// them is not answered, the next run shows the judge the same ones, and the
// maker is not asked to rework them a second time.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run } from './talk-probes/concept-bar.mjs';
import { onDisk } from './talk-probes/shelf.mjs';

test('reworked concepts wait on their talk for the check', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  let reworks = 0;
  let checks = 0;
  const over = ({ task }) => {
    if (task.startsWith('The manager ruled that these')) reworks += 1;
    if (task.startsWith('Confirm or not.') && task.includes(', narrowed')) {
      checks += 1;
      if (checks === 1) return '';
    }
    return null;
  };
  const kept = { lifts: false, stands: false, over,
    held: { talks: onDisk([]) },
    root: fs.mkdtempSync(path.join(os.tmpdir(), 'bar-mend-')) };
  const first = await run(kept).catch((e) => ({ threw: e.message }));
  assert.equal(reworks, 1, JSON.stringify(first).slice(0, 300));
  t.mock.timers.tick(10 * 60_000);
  const got = await run(kept);
  assert.equal(reworks, 1, 'nothing is reworked a second time');
  assert.ok(got.ok, JSON.stringify(got).slice(0, 300));
  assert.equal(got.directions.filter((d) => /, narrowed$/.test(d.headline))
    .length, 5, 'the reworked concepts are what goes on');
});
