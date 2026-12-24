// The chain of a brief's order (LEDGER 5cm): a strategy before any
// route or concept, and no picture paid for ones that any business of
// the trade could carry.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
const { briefChain } = await import('./lib/brief-chain.mjs');

const strategy = { objective: 'they see a specialist',
  pillars: [{ pillar: 'Fit', purpose: 'looks like any cafe today' }],
  notMaking: [{ item: 'a coffee cup', reason: 'any cafe' }], plain: {} };
const make = (verdict) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-chain-'));
  return { dir, chain: briefChain({ dir, service: 'logo',
    metered: (_s, _r, fn) => fn(),
    seats: { strategy: async () => strategy,
      judge: async () => verdict } }) };
};
const drafts = [{ name: 'N', idea: 'a cup', mark: 'symbol' }];

test('the route writer is handed the strategy; good routes pass',
  async () => {
    const { chain, dir } = make({ follows: true, anyFirm: false });
    assert.match(await chain.above('A cafe'), /willNotMake: a coffee cup/);
    assert.deepEqual(await chain.faults('set1', drafts, drafts), []);
    assert.ok(fs.existsSync(path.join(dir, 'chain', 'set1.json')));
  });

test('planted: routes any cafe could carry are sent back', async () => {
  const { chain } = make({ follows: true, anyFirm: true, why: 'a cup' });
  await chain.above('A cafe');
  assert.match((await chain.faults('set1', drafts, drafts))[0], /any business/);
});

const { runWire } = await import('./lib/concept-wire.mjs');

test('planted: a website whose five fit any firm is refused before any '
  + 'preview picture', async () => {
  const five = Array.from({ length: 5 }, (_x, i) => ({ headline: `H${i}`,
    lead: 'l', heroVisual: 'h', layout: ['a'] }));
  const asked = [];
  const r = await runWire({ jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(),
    'wire-')), ask: async ({ task }) => { asked.push(task);
    return { text: JSON.stringify({ concepts: five }) }; } },
  { job: 'INT-t', directorLed: true, ownerJudged: true, brief: 'A cafe',
    rules: [], council: '[]',
    chain: make({ follows: true, anyFirm: true, why: 'any cafe' }).chain },
  { barRetries: 0 });
  assert.equal(r.ok, false);
  assert.match(r.faults.join('; '), /any business of the trade/);
  assert.match(asked[0], /willNotMake: a coffee cup/);
});

// the wiring itself: the order's wire builds its own chain (a loose
// wire lets the planted case through)
const { wired } = await import('./lib/concept-wire-run.mjs');

async function website(anyFirm) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wired-'));
  const five = Array.from({ length: 5 }, (_x, i) => ({ headline: `H${i}`,
    lead: 'l', buttons: ['b'], proof: 'p', heroVisual: 'h',
    layout: ['a'] }));
  const asked = [];
  const chainAsk = async ({ task }) => (asked.push(task), { text:
    JSON.stringify(task.includes('file a short strategy')
      ? { ...strategy, pillars: [{ pillar: 'Fit', purpose: 'p',
        proofSources: ['none'], formats: ['page'], topics: ['t'],
        constraints: ['none'] }] }
      : { follows: true, anyFirm, why: anyFirm ? 'any cafe' : '' }) });
  const order = { judgeBy: 'owner', intake: { brief: { offer: 'cafe' } } };
  const r = await wired({ jobsRoot: root, chainAsk,
    ask: async () => ({ text: JSON.stringify({ concepts: five }) }) },
  order, { picks: [] }, 'INT-t', path.join(root, 'w', 'wire.json'));
  return { wire: r.wire, asked };
}

test('a website order builds its own chain and files it', async () => {
  const x = await website(false);
  assert.equal(x.wire.ok, true, x.wire.faults?.join());
  assert.ok(x.asked.length >= 2);
});

test('planted: a website any cafe could carry is refused', async () => {
  const x = await website(true);
  assert.equal(x.wire.ok, false);
  assert.match(x.wire.faults.join('; '), /any business of the trade/);
});
