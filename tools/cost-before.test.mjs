// Before a paid call the true figure is shown: the door's packs counted,
// at the cold price, plus the largest answer (4er, 4ui).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { coldCost, costNote } from './lib/cost-before.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';

// planted 1: the rival study. 186,000 tokens went in; 0.03 was said,
// 0.85 was paid for its two calls, the first 0.73.
const PACKS = 'x'.repeat(186_000 * 2.6);

test('the study call shows at least what it was billed', () => {
  assert.ok(coldCost('claude-sonnet-5-6', [PACKS]).usd >= 0.73);
});

// planted 2: the showcase's figures, 3 said and 5.35 paid
test('a hand figure never lowers the counted one', () => {
  const big = 'x'.repeat(640_000 * 2.6);
  assert.ok(coldCost('claude-opus-5-6', [big]).usd >= 5.35);
});

test('the gateway says the figure before the call, and after', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cost-before-'));
  const said = [];
  const write = process.stderr.write;
  process.stderr.write = (s) => said.push(String(s)) > 0;
  let before;
  try {
    await withUsage({ job: 'INT-cost', step: 's', role: 'copywriter',
      service: 'social-content', root },
    () => gatedCommand({ provider: 'anthropic',
      model: 'claude-sonnet-5-6', query: 'write one line',
      estimateUsd: 0.03, input: () => [PACKS] }, async () => {
      before = said.join('');
      return { costUsd: 9, units: { tokensIn: 1, tokensOut: 1 } };
    }));
  } finally { process.stderr.write = write; }
  const usd = Number(/expected up to USD ([0-9.]+)/.exec(before)[1]);
  assert.ok(usd >= 0.73, before);
  assert.match(said.join(''), /actual 9.0000, ABOVE: /);
  assert.match(costNote({ outcome: 'ok', costUsd: 1, estimateUsd: 1 }),
    /actual 1.0000$/);
});
