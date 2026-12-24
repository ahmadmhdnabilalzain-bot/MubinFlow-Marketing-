// The logo chain (LEDGER 5cm): a strategy before any route, and no symbol
// picture paid for routes any business of the trade could carry.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
const { logoChain } = await import('./lib/logo-chain.mjs');

const strategy = { objective: 'they see a specialist',
  pillars: [{ pillar: 'Fit', purpose: 'looks like any cafe today' }],
  notMaking: [{ item: 'a coffee cup', reason: 'any cafe' }], plain: {} };
const make = (verdict) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-chain-'));
  return { dir, chain: logoChain({ dir, metered: (_s, _r, fn) => fn(),
    seats: { strategy: async () => strategy,
      judge: async () => verdict } }) };
};
const drafts = [{ name: 'N', idea: 'a cup', mark: 'symbol' }];

test('the route writer is handed the strategy; good routes pass',
  async () => {
    const { chain, dir } = make({ follows: true, anyFirm: false });
    assert.match(await chain.above('A cafe'), /willNotMake: a coffee cup/);
    assert.deepEqual(await chain.faults(1, drafts), []);
    assert.ok(fs.existsSync(path.join(dir, 'chain', 'set1.json')));
  });

test('planted: routes any cafe could carry are sent back', async () => {
  const { chain } = make({ follows: true, anyFirm: true, why: 'a cup' });
  await chain.above('A cafe');
  assert.match((await chain.faults(1, drafts))[0], /any business/);
});
