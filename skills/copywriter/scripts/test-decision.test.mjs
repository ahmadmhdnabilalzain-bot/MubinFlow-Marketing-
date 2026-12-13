import test from 'node:test';
import assert from 'node:assert/strict';
import { decide, revenuePerClick } from './test-decision.mjs';

test('inside the noise: interval spans break-even', () => {
  const r = decide({ control: [28, 1400], variant: [37, 1400],
    minLift: 0.61 });
  assert.equal(r.verdict, 'inside-noise');
  assert.ok(Math.abs(r.lift - 0.643) < 0.01);
});

test('ship: lower bound clears break-even', () => {
  const r = decide({ control: [100, 5000], variant: [200, 5000],
    minLift: 1 });
  assert.equal(r.verdict, 'ship');
});

test('keep control: upper bound under break-even', () => {
  const r = decide({ control: [500, 20000], variant: [510, 20000],
    minLift: 1 });
  assert.equal(r.verdict, 'keep-control');
});

test('revenue per click, and zero clicks does not divide by zero', () => {
  assert.equal(revenuePerClick({ clicks: 200, revenue: 5000 }), 25);
  assert.equal(revenuePerClick({ clicks: 0, revenue: 0 }), 0);
});
