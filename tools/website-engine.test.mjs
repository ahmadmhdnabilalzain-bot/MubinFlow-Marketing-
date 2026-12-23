// The engine over the bound steps (LEDGER 4lc, 4qp): order of steps,
// waits on the client with a reminder, a paid step held without an
// allowance, a re-tick that does nothing twice. Stubbed flow and maker.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { websiteOrderPort } from './lib/website-order-port.mjs';

register();
const PAID = { orderId: 'o1', payments: [{ order: 'o1', paid: true }] };
const { orderJobs } = await import(
  '../packages/worker-service/src/website-order.ts');
const { memoryRecords } = await import(
  '../packages/worker-service/src/records.ts');
const { queuedMessages } = await import(
  '../packages/worker-service/src/client-messages.ts');
const { SERVICE_DEFAULTS } = await import(
  '../packages/worker-service/src/settings.ts');

const base = { client: 'c', brand: { kind: 'existing' }, orderVersion: 1,
  signed: ['website-concept'], records: [{ artifact: 'council-record' },
    { artifact: 'website-concept' }, { artifact: 'concept-preview' }],
  // LEDGER 4re: concept steps need the order paid
  orderId: 'o-1', payments: [{ order: 'o-1', paid: true }] };

/** A flow whose `step` files the record the maker made, as a pass. */
function rig(extra) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'we-')),
    'order.json');
  fs.writeFileSync(file, JSON.stringify({ ...base, ...extra }));
  const calls = [];
  const flow = { main: async (argv) => {
    calls.push(argv[0]);
    const o = JSON.parse(fs.readFileSync(file, 'utf8'));
    const rec = JSON.parse(fs.readFileSync(argv[2], 'utf8'));
    o.records.push(rec);
    if (rec.kind === 'sign-off') o.signed.push(rec.artifact);
    fs.writeFileSync(file, JSON.stringify(o));
  } };
  const makers = { 'website-concept-pictures': async () => {
    calls.push('maker');
    return { records: [{ artifact: 'website-concept-pictures',
      kind: 'sign-off', role: 'creative-director' }] };
  } };
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: 't',
    ports: { websiteOrders: websiteOrderPort('c', { c: file }, flow,
      false, makers) },
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  const row = { id: 'website-order', every: 'order', hour: 0, what: '' };
  const tick = (at = '2026-12-07T04:00:00Z') => orderJobs(e, row, 'c', at,
    'Asia/Dubai');
  return { tick, calls, records, file };
}

test('runs the picture step, then waits on the client for the pick',
  async () => {
    const r = rig({ spend: { cap: 'none' }, ...PAID });
    const out = await r.tick();
    assert.deepEqual(r.calls, ['maker', 'step']);
    assert.equal(out.at(-1).slot, 'pick');
    assert.equal(out.at(-1).state, 'waiting-client');
  });

// LEDGER 4rg: the order job sends no reminder; the scheduler owns them
test('a re-tick files nothing twice and queues nothing more',
  async () => {
    const r = rig({ spend: { cap: 'none' }, ...PAID });
    await r.tick();
    const first = (await queuedMessages(r.records)).length;
    await r.tick('2026-12-07T05:00:00Z');
    await r.tick('2026-12-10T05:00:00Z');
    await r.tick('2026-12-30T06:00:00Z');
    const kinds = (await queuedMessages(r.records)).map((m) => m.kind);
    assert.equal(kinds.filter((k) => k === 'reminder').length, 0);
    assert.deepEqual(r.calls, ['maker', 'step']);
    assert.equal((await queuedMessages(r.records)).length, first);
  });

test('without an allowance the paid step is held and the client told',
  async () => {
    const r = rig({ payments: [] });
    const out = await r.tick();
    assert.deepEqual(r.calls, []);
    assert.notEqual(out.at(-1)?.state, 'done');
    const keys = (await queuedMessages(r.records)).map((m) => m.key);
    // unpaid and the brief not yet confirmed: the client is asked to
    // confirm the brief first (LEDGER 4re)
    assert.ok(keys.some((k) => /\/(payment|brief-confirm)/.test(k)),
      keys.join());
  });
