// The build starts only from a locked pick (LEDGER 4rn): for five
// minutes after the first pick the client may change it in the app;
// the order file takes the pick at its lock and not a moment before.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { lockedPick, storePicks, takeLockedPick } from
  './lib/pick-lock.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';

register();
const { orderJobs } = await import(
  '../packages/worker-service/src/website-order.ts');
const { memoryRecords } = await import(
  '../packages/worker-service/src/records.ts');
const { queuedMessages } = await import(
  '../packages/worker-service/src/client-messages.ts');
const { SERVICE_DEFAULTS } = await import(
  '../packages/worker-service/src/settings.ts');

const FIVE = ['i1', 'i2', 'i3', 'i4', 'i5'];
const REC = { client: 'c', jobNumber: 'C-0001-J001', pick: 'i3',
  order: ['i3', 'i1', 'i2', 'i4', 'i5'], comments: 'warm', by: {
    name: 'Noor', role: 'client' }, firstAt: '2026-12-20T08:00:00.000Z',
  lockedAt: '2026-12-20T08:05:00.000Z', changes: 0,
  at: '2026-12-20T08:00:00.000Z' };
const order = () => ({ client: 'c', job: 'client', pictures: 5,
  shortlist: FIVE.concat(), brand: { kind: 'existing' }, orderVersion: 1,
  signed: ['website-concept', 'website-concept-pictures'],
  records: [{ artifact: 'council-record' }, { artifact: 'website-concept' },
    { artifact: 'concept-preview' },
    { artifact: 'website-concept-pictures' }], spend: { cap: 5 } });

function rig(rec) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pl-')),
    'order.json');
  fs.writeFileSync(file, JSON.stringify(order()));
  const clock = { at: '2026-12-20T08:01:00.000Z' };
  const store = { get: async () => rec ? { ok: true, record: rec }
    : { ok: false }, list: async () => ({ ok: true, records: [] }) };
  const picks = storePicks(store, () => clock.at);
  const calls = [];
  const flow = { main: async (a) => { calls.push(a[0]); } };
  const port = websiteOrderPort('c', { c: file }, flow, false, {}, picks);
  return { file, clock, port, calls };
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('a pick inside its five minutes is not on the order', () => {
  assert.equal(lockedPick(REC, '2026-12-20T08:04:59.999Z'), null);
  assert.equal(lockedPick(REC, '2026-12-20T08:05:00.000Z').pick, 'i3');
  assert.equal(lockedPick(null, '2026-12-20T09:00:00Z'), null);
});

test('the order waits for the lock; then the pick joins it', async () => {
  const r = rig(REC);
  const s1 = await r.port.state('c', 'c');
  assert.deepEqual(s1, { step: 'pick-lock', until: REC.lockedAt });
  assert.equal(read(r.file).picks, undefined);
  r.clock.at = '2026-12-20T08:04:59.000Z';
  assert.equal((await r.port.state('c', 'c')).step, 'pick-lock');
  r.clock.at = '2026-12-20T08:05:01.000Z';
  const s2 = await r.port.state('c', 'c');
  assert.notEqual(s2.step, 'pick-lock');
  assert.notEqual(s2.step, 'pick');
  const o = read(r.file);
  assert.equal(o.picks.length, 1);
  assert.equal(o.picks[0].by.role, 'client');
  assert.equal(o.picks[0].pick, 'i3');
  assert.equal(o.shown.at(-1).picked, 'i3');
});

test('no pick record: the order waits on the client as before',
  async () => {
    const r = rig(null);
    assert.equal((await r.port.state('c', 'c')).step, 'pick');
  });

test('a pick the flow refuses leaves the order waiting for a pick', () => {
  const r = rig(REC);
  const o = order();
  o.shortlist = ['i1', 'i2'];
  fs.writeFileSync(r.file, JSON.stringify(o));
  const t = takeLockedPick(r.file, REC, '2026-12-20T09:00:00Z');
  assert.equal(t.status, 'refused');
  assert.equal(read(r.file).picks, undefined);
});

test('the job ticks: waits and tells once, then builds on after lock',
  async () => {
    const r = rig(REC);
    const records = memoryRecords();
    const e = { records, settings: SERVICE_DEFAULTS, owner: 't',
      ports: { websiteOrders: r.port },
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }),
          acquireRunLease: async () => ({ ok: true }),
          releaseRunLease: async () => ({ ok: true }) } } } };
    const row = { id: 'website-order', every: 'order', hour: 0, what: '' };
    const tick = (at) => orderJobs(e, row, 'c', at, 'Asia/Dubai');
    const a = await tick('2026-12-20T08:01:00Z');
    assert.equal(a.at(-1).state, 'waiting-time');
    assert.deepEqual(r.calls, []);
    await tick('2026-12-20T08:02:00Z');
    const msgs = await queuedMessages(records);
    assert.equal(msgs.filter((m) => m.key.endsWith('/pick-lock')).length, 1);
    assert.match(msgs[0].en, /five minutes/);
    r.clock.at = '2026-12-20T08:05:30Z';
    const b = await tick('2026-12-20T08:06:00Z');
    assert.notEqual(b.at(-1)?.state, 'waiting-time');
    assert.equal(read(r.file).picks.length, 1);
  });

test('the pick reaches the order file whole: written beside, renamed',
  () => {
    const r = rig(REC);
    const before = fs.readFileSync(r.file, 'utf8');
    const real = fs.renameSync;
    fs.renameSync = () => { throw new Error('the disk went away'); };
    try {
      assert.throws(() => takeLockedPick(r.file, REC,
        '2026-12-20T09:00:00Z'), /disk went away/);
    } finally { fs.renameSync = real; }
    // a torn write leaves the old file whole and no stray file beside it
    assert.equal(fs.readFileSync(r.file, 'utf8'), before);
    assert.deepEqual(fs.readdirSync(path.dirname(r.file)), ['order.json']);
    assert.equal(takeLockedPick(r.file, REC, '2026-12-20T09:00:00Z')
      .status, 'taken');
    assert.deepEqual(fs.readdirSync(path.dirname(r.file)), ['order.json']);
  });
