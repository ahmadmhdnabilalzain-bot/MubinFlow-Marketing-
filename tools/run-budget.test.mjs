process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// A live run's own budget (set by its caller, MF_RUN_BUDGET_USD or
// `budgetUsd`) is watched by the gateway for the other vendors: a call that
// would cross it is flagged and still runs (4ys). It never flags a Claude
// call (LEDGER 4ui): a Claude call is logged, with its expected and
// actual cost, and a call over its expectation is flagged.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  gatedCommand, withUsage, writeCap, readFlags,
} from './lib/usage.mjs';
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

const flags = () => readFlags(path.join(process.env.MF_JOBS_ROOT,
  'internal', 'INT-run-budget'));

test('planted: several calls and a running total: a Gemini call past the '
  + 'budget runs and is flagged', async () => {
  const { call, calls } = world('google');
  const ctx = { budgetUsd: 0.5 };
  await call(ctx, 0.15, 0.2);
  await call(ctx, 0.15, 0.2);
  assert.equal(flags().length, 0);
  // 0.4 spent + 0.15 estimated = 0.55 > 0.5: runs, and is flagged
  await call(ctx, 0.15, 0.2);
  assert.deepEqual(calls, [1, 2, 3]);
  assert.match(flags()[0].why, /run's budget is USD 0.5000/);
});

test('the budget can come from the environment, for every other vendor',
  async () => {
    const { call, calls } = world('google');
    process.env.MF_RUN_BUDGET_USD = '0.3';
    try {
      await call({}, 0.15, 0.2);
      await call({}, 0.15, 0.2);
      assert.equal(calls.length, 2);
      assert.match(flags()[0].why, /run's budget/);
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
