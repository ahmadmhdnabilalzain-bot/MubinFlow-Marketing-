process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// A live run's own budget (set by its caller, MF_RUN_BUDGET_USD or
// `budgetUsd`) is kept by the gateway for the other vendors: a call that
// would cross it is refused before it starts. It never refuses a Claude
// call (LEDGER 4ui): a Claude call is logged, with its expected and
// actual cost, and a call over its expectation is flagged.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gatedCommand, withUsage, writeCap } from './lib/usage.mjs';
import { isUncapped } from './lib/claude-uncapped.mjs';

function world(provider = 'anthropic') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'run-budget-'));
  process.env.MF_JOBS_ROOT = dir;
  delete process.env.MF_RUN_BUDGET_USD;
  // a job cap that never binds: the run's budget is what is tested
  writeCap(path.join(dir, 'internal', 'INT-run-budget'), 1000);
  let n = 0;
  const calls = [];
  const call = (ctx, est, cost) => withUsage({ job: 'INT-run-budget',
    step: `step-${n += 1}`, role: 'managing-director', ...ctx }, () =>
    gatedCommand({ provider,
      model: provider === 'google' ? 'gemini-test' : 'claude-sonnet-5-6',
      estimateUsd: est }, async () => {
      calls.push(n);
      return { costUsd: cost, units: {}, text: 'ok' };
    }));
  return { call, calls };
}

test('4ui: Claude is never capped, and a budget set refuses no Claude '
  + 'call', async () => {
  assert.equal(isUncapped('anthropic'), true);
  assert.equal(isUncapped('google'), false);
  const { call, calls } = world();
  for (let i = 0; i < 5; i += 1) await call({}, 0.15, 0.2);
  for (let i = 0; i < 3; i += 1) await call({ budgetUsd: 0.3 }, 0.15, 0.2);
  assert.equal(calls.length, 8);
});

test('planted: several calls and a running total: a Gemini call that '
  + 'would cross the budget is refused before it starts', async () => {
  const { call, calls } = world('google');
  const ctx = { budgetUsd: 0.5 };
  await call(ctx, 0.15, 0.2);
  await call(ctx, 0.15, 0.2);
  // 0.4 spent + 0.15 estimated = 0.55 > 0.5: refused, never run
  await assert.rejects(() => call(ctx, 0.15, 0.2),
    /usage refused: .*run's budget is USD 0.5000/);
  assert.deepEqual(calls, [1, 2]);
  // a smaller call that fits is still allowed: 0.4 + 0.09 <= 0.5
  await call(ctx, 0.09, 0.09);
  assert.equal(calls.length, 3);
  const lines = fs.readFileSync(path.join(process.env.MF_JOBS_ROOT,
    'internal/INT-run-budget/usage.jsonl'), 'utf8').trim().split('\n')
    .map((l) => JSON.parse(l)).filter((l) => l.outcome === 'ok');
  const total = lines.reduce((a, l) => a + l.costUsd, 0);
  assert.ok(total <= 0.5 + 1e-9, `spent ${total}`);
});

test('the budget can come from the environment, for every other vendor',
  async () => {
    const { call, calls } = world('google');
    process.env.MF_RUN_BUDGET_USD = '0.3';
    try {
      await call({}, 0.15, 0.2);
      await assert.rejects(() => call({}, 0.15, 0.2), /run's budget/);
      assert.equal(calls.length, 1);
    } finally { delete process.env.MF_RUN_BUDGET_USD; }
  });

test('an estimate may depend on what the door packed', async () => {
  const { call, calls } = world();
  const seen = [];
  await call({ budgetUsd: 1 }, (k) => { seen.push(typeof k.text);
    return 0.1; }, 0.1);
  assert.deepEqual(seen, ['string']);
  assert.equal(calls.length, 1);
});
