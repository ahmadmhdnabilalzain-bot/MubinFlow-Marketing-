import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inParallel } from './lib/parallel.mjs';

test('runs at most `limit` at once, keeps the order (4wm)', async () => {
  let now = 0; let max = 0;
  const r = await inParallel([1, 2, 3, 4, 5, 6, 7], 3, async (x) => {
    now++; max = Math.max(max, now);
    await new Promise((s) => setTimeout(s, 10)); now--; return x * 2;
  });
  assert.deepEqual(r, [2, 4, 6, 8, 10, 12, 14]);
  assert.equal(max, 3);
});
test('planted: a failure rejects and starts nothing new', async () => {
  let started = 0;
  await assert.rejects(inParallel([1, 2, 3, 4, 5], 1, async (x) => {
    started++; if (x === 2) throw new Error('no'); }), /no/);
  assert.equal(started, 2);
});
