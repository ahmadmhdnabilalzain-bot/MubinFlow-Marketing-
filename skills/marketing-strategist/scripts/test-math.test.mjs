import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cells, geo, margin, odds, reach, sampleFor,
} from './test-math.mjs';

test('margin and n round trip', () => {
  assert.equal(sampleFor(0.03), 1068);
  assert.ok(margin(1068) <= 0.03);
  assert.throws(() => sampleFor(0));
});

test('geo: halving the noise quarters the area-weeks', () => {
  const a = geo({ sigma: 6, areas: 3, weeks: 6, effect: 4 });
  const b = geo({ sigma: 3, areas: 3, weeks: 6, effect: 4 });
  assert.equal(a.areaWeeksPerArm, 4 * b.areaWeeksPerArm);
  assert.equal(b.seen, true);
});

test('odds, cells and reach edge cases', () => {
  assert.equal(odds({ lapsed: 0.2, active: 0.2, nLapsed: 100,
    nActive: 100 }).ratio, 1);
  assert.equal(odds({ lapsed: 0.3, active: 0, nLapsed: 100,
    nActive: 100 }).ratio, null);
  const c = cells({ budget: 1000, minConversions: 10,
    costPerConversion: 100, causes: [{ name: 'a', weight: 1 }] });
  assert.deepEqual(c.cells, [{ name: 'a', aed: 1000, conversions: 10 }]);
  const r = reach({ spend: 100, people: 400, audience: 1000, share: 1,
    frequency: 1, budget: 100 });
  assert.equal(r.cost, 250);
  assert.equal(r.fits, false);
  assert.equal(r.shareBudgetReaches, 0.4);
});
