import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, modifiedZ, median, paceAlert } from './alert-check.mjs';

const day = (spend, clicks, conversions) => ({ spend, clicks, conversions });
const steady = Array.from({ length: 10 }, (_, i) =>
  day(190 + (i % 3) * 10, 140 + (i % 4) * 5, 8 + (i % 3)));

test('a normal day raises nothing', () => {
  const out = evaluate({ platform: 'google', dailyBudget: 200,
    today: day(205, 142, 9), history: steady });
  assert.deepEqual(out, []);
});

test('spend 2.1x budget on Google is an alert; 1.8x on Meta too', () => {
  assert.equal(paceAlert({ platform: 'google', dailyBudget: 100,
    spend: 210 }).level, 'ALERT');
  assert.equal(paceAlert({ platform: 'meta', dailyBudget: 100,
    spend: 180 }).level, 'ALERT');
  assert.equal(paceAlert({ platform: 'google', dailyBudget: 100,
    spend: 160 }).level, 'WARN');
});

test('clicks steady and results gone reads as a tracking break', () => {
  const out = evaluate({ platform: 'google', dailyBudget: 200,
    today: day(200, 140, 0), history: steady });
  const rules = out.map((r) => r.rule);
  assert.ok(rules.includes('TRACKING_BREAK'));
  assert.ok(rules.includes('NO_RESULTS'));
});

test('edge: a flat history (MAD of 0) still scores a spike', () => {
  const flat = [10, 10, 10, 10, 10, 10];
  assert.equal(median(flat), 10);
  assert.equal(modifiedZ(flat, 10), 0);
  assert.equal(modifiedZ(flat, 30), Infinity);
  const hist = flat.map(() => day(100, 50, 10));
  const out = evaluate({ platform: 'meta', dailyBudget: 100,
    today: day(100, 50, 2), history: hist });
  assert.ok(out.some((r) => r.rule === 'COST_SPIKE'));
});

test('edge: empty history and zero budget give no alert and no crash', () => {
  const out = evaluate({ platform: 'google', dailyBudget: 0,
    today: day(0, 0, 0), history: [] });
  assert.deepEqual(out, []);
});
