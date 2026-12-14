import assert from 'node:assert/strict';
import test from 'node:test';
import { liability, allocate, rewardCost } from './loyalty-liability.mjs';

test('liability, allocation and reward cost give the worked sums', () => {
  assert.equal(liability(
    { points: 2000000, aedPerPoint: 0.01, redeemRate: 0.7 }), 14000);
  assert.deepEqual(allocate(
    { salePrice: 100, goodsValue: 100, awardValue: 5 }),
  { goods: 95.24, award: 4.76 });
  assert.ok(Math.abs(rewardCost(
    { earnPerAed: 1, aedPerPoint: 0.01, redeemRate: 0.7 }) - 0.007) < 1e-9);
});

test('edge: a redeem rate over 1 or zero values are refused', () => {
  assert.throws(() => liability(
    { points: 10, aedPerPoint: 0.01, redeemRate: 1.2 }));
  assert.throws(() => allocate(
    { salePrice: 50, goodsValue: 0, awardValue: 0 }));
  assert.equal(liability(
    { points: 0, aedPerPoint: 0.01, redeemRate: 0.5 }), 0);
});
