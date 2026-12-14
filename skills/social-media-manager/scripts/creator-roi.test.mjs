import test from 'node:test';
import assert from 'node:assert/strict';
import { roi, split, rate } from './creator-roi.mjs';

test('roi counts fee, usage and ad in the total', () => {
  const r = roi({ fee: 4000, usage: 2000, ad: 3000, views: 52000,
    engaged: 14000, results: 9 });
  assert.equal(r.total, 9000);
  assert.equal(r.perEngagedView, 0.64);
  assert.equal(r.perResult, 1000);
  assert.deepEqual(r.flags, []);
});

test('edge: zero total cost is refused, no ad spend is flagged', () => {
  assert.throws(() => roi({ fee: 0, views: 10, engaged: 5, results: 1 }));
  const r = roi({ fee: 1000, views: 10, engaged: 5, results: 0 });
  assert.ok(r.flags.includes('no-amplification-cost'));
  assert.ok(r.flags.includes('no-results-recorded'));
});

test('split sums and the holdback', () => {
  const r = split({ total: 60000, organic: 35, paid: 45, creators: 20 });
  assert.equal(r.money.paid, 27000);
  assert.equal(r.holdback, 6000);
  assert.deepEqual(r.flags, []);
});

test('edge: shares not 100 and organic under the floor', () => {
  const r = split({ total: 1000, organic: 10, paid: 60, creators: 20 });
  assert.ok(r.flags.includes('shares-not-100'));
  assert.ok(r.flags.includes('organic-under-floor'));
});

test('rate flags a quote far above the peer middle', () => {
  const r = rate({ quote: 9000, median: 40000, peers: [110, 140] });
  assert.equal(r.perThousand, 225);
  assert.ok(r.flags.includes('over-peer-band'));
  assert.throws(() => rate({ quote: 1, median: 0 }));
});
