process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// LEDGER 4ui: no cap stops a Claude call; each call logs its expected
// (estimateUsd) and actual (costUsd) cost, and a call over its
// expectation by more than half is flagged with the reason, from its
// own usage. tools/cost-watch.mjs prints it per job and step.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { gatedCommand, readUsage, withUsage } from './lib/usage.mjs';
import { flagOf, FLAG_RATIO } from './lib/cost-flag.mjs';
import { main, summarise, usageFiles, callsOf } from './cost-watch.mjs';

const rig = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cost-watch-'));
  const dir = path.join(root, 'internal', 'INT-watch');
  const as = (step, spec, units, cost) => withUsage({ job: 'INT-watch',
    step, role: 'managing-director', root }, () => gatedCommand(
    { provider: 'anthropic', model: 'claude-sonnet-5-5', ...spec },
    async () => ({ costUsd: cost, units, text: 'ok' })));
  return { root, dir, as };
};

test('4ui: a call far over its expectation runs, and is flagged with '
  + 'the cold cache write as the reason', async () => {
  const { dir, as } = rig();
  await as('reply-r1', { estimateUsd: 0.05, expectTokensIn: 20_000 },
    { tokensIn: 21_000, tokensOut: 300, cacheRead: 0,
      cacheWrite: 20_500 }, 0.16);
  const [l] = readUsage(dir);
  assert.equal(l.costUsd, 0.16);
  assert.equal(l.estimateUsd, 0.05);
  assert.equal(l.flag.ratio, 3.2);
  assert.match(l.flag.reasons[0], /cold cache write: 20,500 of 21,000/);
});

test('a call within half over its expectation is not flagged', async () => {
  const { dir, as } = rig();
  await as('reply-r1', { estimateUsd: 0.1 }, { tokensIn: 100,
    tokensOut: 100 }, 0.14);
  await as('reply-r2', { estimateUsd: 0.1 }, { tokensIn: 100,
    tokensOut: 100 }, 0.15);
  assert.equal(readUsage(dir).filter((l) => l.flag).length, 0);
  assert.ok(FLAG_RATIO === 1.5);
});

test('the reasons come from the usage: output, prefix and retry',
  async () => {
    const { dir, as } = rig();
    await as('reply-r1', { estimateUsd: 0.02, expectTokensIn: 5_000 },
      { tokensIn: 40_000, tokensOut: 4_000, cacheRead: 40_000,
        cacheWrite: 0 }, 0.2);
    await as('reply-r1', { estimateUsd: 0.02 }, { tokensIn: 100,
      tokensOut: 50 }, 0.1);
    const [a, b] = readUsage(dir);
    const first = a.flag.reasons.join('|');
    assert.match(first, /output longer than expected: 4,000 tokens/);
    assert.match(first, /larger prefix than the step's norm: 40,000/);
    assert.doesNotMatch(first, /retry/);
    assert.match(b.flag.reasons.join('|'), /retry: attempt 2 of step/);
  });

test('4ui: no money cap, budget or cap file refuses a Claude call',
  async () => {
    const { dir, as } = rig();
    process.env.MF_RUN_BUDGET_USD = '0.001';
    try {
      for (let i = 0; i < 3; i += 1) {
        await as(`s${i}`, { estimateUsd: 50 }, { tokensIn: 1 }, 60);
      }
    } finally { delete process.env.MF_RUN_BUDGET_USD; }
    assert.equal(readUsage(dir).length, 3);
  });

test('cost-watch prints expected, actual, flagged calls and reasons '
  + 'per job and step', async () => {
  const { root, as } = rig();
  await as('reply-r1', { estimateUsd: 0.05 }, { tokensIn: 21_000,
    tokensOut: 300, cacheWrite: 20_500 }, 0.16);
  await as('judge-1', { estimateUsd: 0.1 }, { tokensIn: 10,
    tokensOut: 10 }, 0.08);
  const out = main([root]);
  assert.match(out, new RegExp('INT-watch / reply-r1: 1 call\\(s\\), '
    + 'expected USD 0.0500, actual USD 0.1600  <- OVER EXPECTED'));
  assert.match(out, new RegExp('INT-watch / judge-1: 1 call\\(s\\), '
    + 'expected USD 0.1000, actual USD 0.0800\n'));
  assert.match(out, new RegExp('FLAGGED .*expected USD 0.0500, actual '
    + 'USD 0.1600 \\(3.2x\\)'));
  assert.match(out, / {4}- cold cache write: 20,500 of 21,000/);
  assert.match(out, new RegExp('total: expected USD 0.1500, actual '
    + 'USD 0.2400, 1 flagged'));
  assert.equal(JSON.parse(main([root, '--json'])).length, 2);
});

test('cost-watch judges an older line that carries no flag', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cost-watch-'));
  const f = path.join(root, 'usage.jsonl');
  const line = { at: 't', job: 'INT-old', step: 'x', provider: 'anthropic',
    model: 'claude-sonnet-5-5', outcome: 'ok', estimateUsd: 0.01,
    costUsd: 0.5, units: { tokensIn: 10, tokensOut: 2_000 } };
  fs.writeFileSync(f, `${JSON.stringify(line)}\n`);
  assert.deepEqual(usageFiles(root), [f]);
  const [g] = summarise(callsOf(f));
  assert.equal(g.flagged.length, 1);
  assert.match(g.flagged[0].reasons[0], /output longer than expected/);
  assert.equal(flagOf({ ...line, provider: 'google' }), null);
});
