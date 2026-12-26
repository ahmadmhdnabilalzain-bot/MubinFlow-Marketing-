// A run that stops while the hand-over note is being filed leaves it half
// filed: the next run finishes the note and never asks about it as if it
// were the producer's own dispute. Stand-ins only.
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

for (const nth of [1, 2, 3, 4]) {
  test(`stopped at order write ${nth} of the picture step`, async () => {
    const file = cardOrder();
    const { deps } = standInDeps(file);
    const step = (name) => runCardStep(name, { file, deps,
      jobNumber: 'job-1' });
    await step('concept-cards');
    const real = fs.renameSync;
    let writes = 0;
    fs.renameSync = (from, to) => {
      if (to === file && (writes += 1) === nth) throw new Error('stopped');
      return real.call(fs, from, to);
    };
    try { await step('card-preview'); } catch (e) {
      assert.equal(e.message, 'stopped');
    } finally { fs.renameSync = real; }
    const got = await step('card-preview');
    assert.notEqual(got?.ok, false, got?.message);
    const { talks } = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual((talks ?? []).filter((t) => t.state !== 'confirmed')
      .map((t) => t.id), []);
  });
}
