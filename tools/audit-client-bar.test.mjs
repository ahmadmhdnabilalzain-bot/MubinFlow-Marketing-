import assert from 'node:assert/strict';
import test from 'node:test';
import { barFaultsOf } from './lib/client-memory-hooks.mjs';

const piece = (id, channel, period, ctr) => ({ id, channel,
  results: { period, impressions: 100, metrics: { ctr } } });
const record = { pieces: [piece('a', 'instagram', '2026-10', 0.02),
  piece('b', 'instagram', '2026-11', 0.03),
  piece('c', 'tiktok', '2026-10', 0.02),
  piece('d', 'tiktok', '2026-11', 0.01)] };

test('each figure needs its own verdict, not one somewhere', () => {
  const said = 'Instagram ctr 3.00% against 2.00%: beaten. '
    + 'TikTok ctr was 1.00% this month.';
  const faults = barFaultsOf(record, said, '2026-11');
  assert.equal(faults.length, 1);
  assert.match(faults[0], /tiktok ctr/);
});

test('a report that judges every figure passes, filed as JSON', () => {
  const body = { results: ['instagram ctr 3.00%: beaten.',
    'tiktok ctr 1.00% against 2.00%: not beaten.'] };
  assert.deepEqual(barFaultsOf(record, JSON.stringify(body), '2026-11'), []);
});
