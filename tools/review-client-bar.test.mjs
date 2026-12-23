// An honest report sentence with an abbreviation in it is not cut apart.
import assert from 'node:assert/strict';
import test from 'node:test';
import { barFaultsOf } from './lib/client-memory-hooks.mjs';

const piece = (id, period, ctr) => ({ id, channel: 'instagram',
  results: { period, impressions: 100, metrics: { ctr } } });
const record = { pieces: [piece('a', '2026-10', 0.02),
  piece('b', '2026-11', 0.03)] };

for (const said of [
  'Instagram ctr was 3.00% vs. 2.00% last month: beaten.',
  'Instagram ctr, approx. 3%, is beaten.',
  'Instagram ctr 3.00% (vs. October) beaten.']) {
  test(`one sentence holds the verdict: ${said}`, () => {
    assert.deepEqual(barFaultsOf(record, JSON.stringify([said]),
      '2026-11'), []);
  });
}

test('a verdict in another sentence still does not count', () => {
  const said = 'Instagram ctr was 3.00%. Reach beaten.';
  assert.equal(barFaultsOf(record, said, '2026-11').length, 1);
});
