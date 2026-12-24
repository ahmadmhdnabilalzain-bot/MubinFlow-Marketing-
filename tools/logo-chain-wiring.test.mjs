// The logo's chain through the order's real ports (LEDGER 5cm): the real
// chain seats and meter, only the model stood in. A loose wire fails here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { orderPorts } from './lib/logo-ports-order.mjs';
import { makers } from './lib/logo-run.mjs';
import { readChain, chainFaults } from './lib/piece-chain.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { standInGuide, standInSymbols } from
  './lib/logo-symbol-sample.mjs';
import { cafeBrief, cafeSheet } from './lib/logo-fixture.mjs';

const STRATEGY = { objective: 'they see a specialist', pillars: [{
  pillar: 'Fit', purpose: 'every cafe looks alike', proofSources: ['none'],
  formats: ['logo'], topics: ['counter'], constraints: ['none'] }],
notMaking: [{ item: 'a coffee cup', reason: 'any cafe' }],
rivals: { allShow: ['cups'], weDoNot: 'no cup' }, plain: {} };

async function run(anyFirm) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-wire-'));
  const asked = [];
  const chainAsk = async ({ task }) => (asked.push(task), { text:
    JSON.stringify(task.includes('file a short strategy') ? STRATEGY
      : { follows: true, anyFirm, why: anyFirm ? 'a cup' : '' }) });
  const ports = orderPorts({ dir, job: 'logo-t', brief: cafeBrief,
    sheet: cafeSheet(), chainAsk });
  const kept = { 'brief.json': cafeBrief, 'sheet.json': cafeSheet() };
  const st = { dir, get: (n, d) => kept[n] ?? d, put: (n, v) => {
    kept[n] = v; }, save: () => {} };
  const real = standInSymbols(standInGuide(fs.mkdtempSync(
    path.join(os.tmpdir(), 'guide-'))));
  let drawn = 0;
  const symbols = new Proxy(real, { get: (t, k) => (typeof t[k]
    === 'function' ? (...a) => (drawn++, t[k](...a)) : t[k]) });
  const writes = [];
  const r = await makers({ st, symbols, chain: ports.chain,
    ask: async (task) => (writes.push(task),
      JSON.stringify({ routes: standInRoutes(1).routes })) })
    .routes('c', 'o', 1);
  return { r, asked, writes, drawn, job: path.join(dir, 'job') };
}

test('the writer gets the strategy; the set is filed for the gateway',
  async () => {
    const x = await run(false);
    assert.equal(x.r.ok, true, x.r.message);
    assert.ok(x.drawn > 0);
    assert.match(x.asked[0], /the studies/);
    assert.match(x.writes[0], /willNotMake: a coffee cup/);
    assert.deepEqual(chainFaults(readChain(x.job, 'set1')), []);
  });

test('planted: routes any cafe could carry reach no symbol', async () => {
  const x = await run(true);
  assert.equal(x.r.ok, false);
  assert.match(x.r.message, /any business of the trade/);
  assert.equal(x.drawn, 0);
});
