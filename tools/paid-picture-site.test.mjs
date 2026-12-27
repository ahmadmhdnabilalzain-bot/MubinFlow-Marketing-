// Two sites, or two orders, that ask the same picture never share it: each
// buys its own, and each takes up only its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { answeredMedia, command, hasFile } from './lib/paid-answers.mjs';
import { jobKey, scope } from './lib/paid-jobs.mjs';
import { withUsage } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

process.env.MF_JOBS_ROOT = path.join(tempDir('paid-site-'), 'jobs');

const OP = { endpoint: 'fal-ai/x', body: { prompt: 'A shop front.',
  image_size: { width: 1080, height: 1350 } } };
const site = (job, order) => ({ job, order, step: 'website-picture',
  role: 'generation-specialist', service: 'website' });
let paid = 0;
const buy = (at) => command(() => withUsage(at, () => answeredMedia(OP,
  async () => {
    paid += 1;
    return { ok: true, files: [new Uint8Array([paid])] };
  }, hasFile)));

test('the same prompt is bought once for each site and order', async () => {
  const all = [site('INT-site-a'), site('INT-site-b'),
    site('INT-site-a', 'order-2')];
  const first = [];
  for (const at of all) first.push([...(await buy(at)).files[0]]);
  assert.equal(paid, 3);
  const again = [];
  for (const at of all) again.push([...(await buy(at)).files[0]]);
  assert.equal(paid, 3, 'a rerun bought');
  assert.deepEqual(again, first, 'one took up another\'s picture');
  assert.equal(new Set(first.map(String)).size, 3);
});

test('a provider\'s job number is filed for one site and order alone',
  async () => {
    const key = (at) => withUsage(at, async () => jobKey('queue',
      scope('agency'), '', 'https://queue.fal.run/x', OP.body));
    const keys = await Promise.all([site('INT-site-a'), site('INT-site-b'),
      site('INT-site-a', 'order-2')].map(key));
    assert.equal(new Set(keys).size, 3);
  });
