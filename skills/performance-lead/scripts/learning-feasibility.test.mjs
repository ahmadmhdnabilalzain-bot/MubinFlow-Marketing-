import test from 'node:test';
import assert from 'node:assert/strict';
import { feasibility } from './learning-feasibility.mjs';

test('Meta: AED 300 a day at AED 40 gives 52 results, enough', () => {
  const r = feasibility({ platform: 'meta', dailyBudget: 300,
    costPerResult: 40 });
  assert.equal(r.ok, true);
});

test('Meta: AED 100 a day at AED 40 fails and names the budget', () => {
  const r = feasibility({ platform: 'meta', dailyBudget: 100,
    costPerResult: 40 });
  assert.equal(r.ok, false);
  assert.equal(r.needDailyBudget, 286);
});

test('TikTok needs 10x the cost per result as daily budget', () => {
  assert.equal(feasibility({ platform: 'tiktok', dailyBudget: 400,
    targetCpa: 40 }).ok, true);
  assert.equal(feasibility({ platform: 'tiktok', dailyBudget: 300,
    targetCpa: 40 }).ok, false);
});

test('edge: zero budget, missing cost and unknown platform fail', () => {
  assert.equal(feasibility({ platform: 'meta', dailyBudget: 0,
    costPerResult: 40 }).ok, false);
  assert.equal(feasibility({ platform: 'meta', dailyBudget: 50 }).ok,
    false);
  assert.match(feasibility({ platform: 'x', dailyBudget: 50,
    costPerResult: 5 }).reason, /unknown/);
});
