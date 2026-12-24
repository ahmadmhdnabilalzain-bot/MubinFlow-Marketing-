// LEDGER 4ys and 4za: no money figure stops a client's job; our own
// test and practice runs keep their stops. Every spend is still filed
// by the usage gateway (usage.test.mjs holds that side).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { liveProblems } from './lib/council-gate.mjs';
import { orderPorts } from './lib/logo-ports-order.mjs';
import { cafeBrief, cafeSheet } from './lib/logo-fixture.mjs';

const WORST = { seats: [{ model: 'm', vendor: 'other', usd: 9, asks: 1 }],
  slips: { asks: 0, usd: 0 }, usd: 9, unknown: [] };
const gate = (job, cap) => liveProblems({ input: { job }, opts: {},
  now: Date.now(), preflight: [], worst: WORST, cap, held: 0 })
  .filter((p) => /\bcap\b/.test(p));

test('4ys: the council never stops a client job on a cap', () => {
  assert.deepEqual(gate('C-0001-J001', null), []);
  assert.deepEqual(gate('C-0001-J001', 1), []);
});

test('4ys: the council still holds our practice run to its cap', () => {
  assert.equal(gate('INT-practice', null).length, 1);
  assert.equal(gate(undefined, 1).length, 1);
});

test('4ys: a client logo order has no money figure on its marks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'money-'));
  const p = orderPorts({ dir, job: 'logo-l1', brief: cafeBrief,
    sheet: cafeSheet() });
  assert.equal(p.symbols.maxUsd, Infinity);
  assert.equal(fs.existsSync(
    path.join(dir, 'job', 'order-file', 'cap.json')), false);
});
