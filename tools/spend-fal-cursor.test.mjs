// A usage page that hands back a cursor already seen stops the read with an
// error: never for ever, and never a partial sum shown as the whole.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchUsage } from './lib/spend-fal.mjs';

test('the same cursor twice stops the read', async () => {
  let pages = 0;
  const fetch = async () => ({ status: 200, json: async () => ({
    time_series: [{ bucket: 'd', results: [] }],
    // counted, so a loop fails here and never hangs
    has_more: (pages += 1) < 20, next_cursor: 'SAME' }) });
  await assert.rejects(fetchUsage(undefined, fetch), /same cursor twice/);
  assert.equal(pages, 2);
});
