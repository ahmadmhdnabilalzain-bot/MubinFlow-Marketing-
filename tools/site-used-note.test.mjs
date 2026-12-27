// A run that stops while the hand-over note is being filed leaves it half
// filed: the next run finishes the note and never asks about it as if it
// were the producer's own dispute. Stand-ins only.
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { producerSays } from './lib/site-used.mjs';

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

test('a producer who answers neither settled nor open: held, one row',
  async () => {
    const order = { jobNumber: 'job-1' };
    const ctx = { order, jobNumber: 'job-1', save: () => {},
      cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'used-')),
      seat: async ({ step }) => {
        if (step === 'used-read') return 'Hmm.';
        if (step === 'used-answer') {
          return '{"wrong":false,"words":"It is right."}';
        }
        return JSON.stringify({ 'business-read@1': { wrong: true,
          words: 'The date is off.' }, own: { wrong: false } });
      } };
    const sources = [{ at: 'business-read@1', artifact: 'business-read',
      version: 1, maker: 'marketing-strategist', text: 'A read.' }];
    for (let run = 0; run < 3; run += 1) {
      const got = await producerSays(ctx, 'concept-cards',
        'generation-specialist', null, sources);
      assert.match(got.hold ?? '', /not confirmed/);
      assert.equal(order.approvals.length, 1);
    }
  });
