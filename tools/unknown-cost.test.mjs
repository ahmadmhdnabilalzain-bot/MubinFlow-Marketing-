// A call that reports no cost is recorded as unknown, never USD 0, and
// every total that leaves it out says so.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gatedCommand, readUsage, spentUsd, withUsage } from
  './lib/usage.mjs';
import { render, summarise } from './lib/spend-report.mjs';
import { costTruth, renderCost } from './lib/spend-cost-report.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'unknown-cost-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const JOB = 'INT-unknown-cost';

async function lineOf(answer) {
  fs.mkdirSync(path.join(root, 'internal', JOB), { recursive: true });
  await withUsage({ job: JOB, step: 'guide-gap', role: 'copywriter',
    service: 'seo-geo', root },
    () => gatedCommand({ provider: 'anthropic', model: 'claude-sonnet-5-6',
      query: 'x', estimateUsd: 0.2 }, async () => answer));
  return readUsage(path.join(root, 'internal', JOB)).at(-1);
}

for (const [what, answer] of [['none', {}], ['null', { costUsd: null }],
  ['not a number', { costUsd: Number.NaN }]]) {
  test(`a cost that is ${what} is recorded as unknown and held`, async () => {
    const line = await lineOf(answer);
    assert.equal(line.outcome, 'ok');
    assert.equal(line.costUsd, 'unknown');
    assert.equal(spentUsd([line]), 0.2);
  });
}

test('a reported cost, also nought, is recorded as reported', async () => {
  for (const costUsd of [0, 0.05]) {
    const line = await lineOf({ costUsd });
    assert.deepEqual([line.costUsd, line.basis], [costUsd, 'reported']);
  }
});

const row = (callId, costUsd) => ({ at: '2026-12-23T10:00:00+04:00',
  callId, job: JOB, provider: 'anthropic', model: 'm', outcome: 'ok',
  costUsd, estimateUsd: 0.2, units: {}, service: 'seo-geo' });

test('both totals say that some cost is not known', () => {
  const rows = [row('a', 0.1), row('b', 'unknown')];
  const said = /Some cost is not known: 1 call/;
  assert.match(render(summarise(rows)), said);
  assert.match(renderCost(costTruth(rows)), said);
  assert.doesNotMatch(render(summarise([row('a', 0.1)])), /not known/);
});
