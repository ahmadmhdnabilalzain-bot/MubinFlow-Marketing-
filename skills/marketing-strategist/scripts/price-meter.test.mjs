import assert from 'node:assert/strict';
import test from 'node:test';
import { priceMeter } from './price-meter.mjs';

const d = {
  tooCheap: [20, 25, 30, 30, 35, 40],
  cheap: [35, 40, 45, 50, 50, 55],
  expensive: [60, 65, 70, 75, 80, 85],
  tooExpensive: [80, 90, 95, 100, 110, 120],
};

test('the four points come out in the usual order', () => {
  const r = priceMeter(d);
  assert.equal(r.n, 6);
  for (const k of ['pointOfMarginalCheapness', 'optimumPricePoint',
    'indifferencePricePoint', 'pointOfMarginalExpensiveness']) {
    assert.equal(typeof r[k], 'number', k);
  }
  assert.ok(r.pointOfMarginalCheapness <= r.indifferencePricePoint);
  assert.ok(r.indifferencePricePoint <= r.pointOfMarginalExpensiveness);
});

test('edge: uneven arrays throw; answers in the wrong order give null', () => {
  assert.throws(() => priceMeter({ ...d, cheap: [1] }));
  const flipped = { tooCheap: [50, 50], cheap: [40, 40],
    expensive: [30, 30], tooExpensive: [20, 20] };
  assert.equal(priceMeter(flipped).optimumPricePoint, null);
});
