// The client's pick reaches the order file (LEDGER 4yc): a website
// order has no change window, so the build starts at the pick. The
// lock time a record carries is read by lockedPick alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { lockedPick, storePicks, takeLockedPick } from
  './lib/pick-lock.mjs';
import { approvedPictures, fileSha } from './lib/build-match.mjs';
import { runBound } from './lib/website-steps.mjs';
import { SEQUENCE } from './lib/website-state.mjs';
import { conceptFingerprint } from './lib/concept-fingerprint.mjs';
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

test('the pick joins the order at once, whatever lock time a record '
  + 'carries (LEDGER 4yc)', async () => {
  const r = rig(REC);
  const s1 = await r.port.state('c', 'c');
  assert.notEqual(s1.step, 'pick-lock');
  assert.notEqual(s1.step, 'pick');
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

test('the job ticks: the pick builds on at once, no wait, no lock '
  + 'message (LEDGER 4xm, 4yc)', async () => {
  const r = rig(REC);
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: 't',
    ports: { websiteOrders: r.port },
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  const row = { id: 'website-order', every: 'order', hour: 0, what: '' };
  const a = await orderJobs(e, row, 'c', '2026-12-20T08:01:00Z',
    'Asia/Dubai');
  assert.ok(!a.some((x) => x.state === 'waiting-time'));
  assert.equal(read(r.file).picks.length, 1);
  const msgs = await queuedMessages(records);
  assert.ok(!msgs.some((m) => m.key.endsWith('/pick-lock')));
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

// the build takes the picture picked, by its print: never a newer one
test('a picture that is not the one picked holds the build', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-'));
  const put = (name, bytes) => {
    fs.writeFileSync(path.join(dir, name), bytes);
    return path.join(dir, name);
  };
  const a = put('a.png', 'picture A');
  const preview = (image) => put('preview.json', JSON.stringify({ body: {
    previews: [{ concept: 'i3', image, outcome: 'passed' }] } }));
  const doc = preview(a);
  const before = SEQUENCE.slice(0, SEQUENCE.indexOf('website-build'));
  const file = put('order.json', JSON.stringify({ ...order(),
    orderId: 'o1', payments: [{ order: 'o1', paid: true }],
    signed: before, records: before.map((artifact) => ({ artifact,
      ...(artifact === 'concept-preview' ? { files: [doc] } : {}) })) }));
  takeLockedPick(file, { ...REC, print: fileSha(a) }, REC.lockedAt);
  const ran = [];
  const build = () => runBound('website-build', { file,
    flow: { main: async () => {} }, makers: { 'website-build':
      async () => { ran.push(1); return { ok: false }; } } });
  const picked = () => approvedPictures(read(file));
  assert.equal(picked()[0].sha256, fileSha(a));
  const held = async (why) => {
    const r = await build();
    assert.equal(r.code, 'not-connected', why);
    assert.match(r.message, /approved picture of i3 is gone or changed/);
    assert.deepEqual(ran, [], why);
  };
  preview(put('b.png', 'picture B, newer'));
  await held('a newer preview');
  preview(a);
  fs.writeFileSync(a, 'picture A, cut');
  await held('other bytes under the name');
  fs.rmSync(a);
  await held('a missing file');
  fs.writeFileSync(a, 'picture A');
  assert.doesNotMatch((await build()).message ?? '', /approved picture/);
});

// a pick from before prints: taken from the one preview ever made
const atBuild = (previews, older) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-'));
  const put = (name, bytes) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), bytes);
    return path.join(dir, name);
  };
  const a = put('a.png', 'picture A');
  const doc = put('preview.json', JSON.stringify({ body: { previews:
    previews ? [{ concept: 'i3', image: a, outcome: 'passed' }] : [] } }));
  if (older) put('superseded/x-concept-preview.records.json', '{}');
  const before = SEQUENCE.slice(0, SEQUENCE.indexOf('website-build'));
  const file = put('order.json', JSON.stringify({ ...order(),
    orderId: 'o1', payments: [{ order: 'o1', paid: true }],
    signed: before, records: before.map((artifact) => ({ artifact,
      ...(artifact === 'concept-preview' ? { files: [doc] } : {}) })) }));
  takeLockedPick(file, REC, REC.lockedAt);
  return { a, file, build: () => runBound('website-build', { file,
    flow: { main: async () => {} }, makers: { 'website-build':
      async () => ({ ok: false }) } }) };
};
const NO_PRINT = /the pick of i3 carries no print/;

test('a pick with no print takes it from the only preview', async () => {
  const r = atBuild(true, false);
  assert.doesNotMatch((await r.build()).message ?? '', NO_PRINT);
  const pick = read(r.file).picks.at(-1);
  assert.equal(pick.print, fileSha(r.a));
  assert.equal(pick.printFrom, 'the only preview made');
});

for (const [name, previews, older] of [['two previews were made', true,
  true], ['no preview is on file', false, false]]) {
  test(`a pick with no print is held when ${name}`, async () => {
    const r = atBuild(previews, older);
    const got = await r.build();
    assert.equal(got.code, 'not-connected');
    assert.match(got.message, NO_PRINT);
    assert.equal(read(r.file).picks.at(-1).print, undefined);
  });
}

// the tools' fingerprint of a concept set is the contract's own
test('a concept set with layout and palette prints as the contract',
  async () => {
    const { marketingConceptFingerprint } = await import(
      '../packages/contract/src/marketing-landing-concepts.ts');
    const set = [{ id: 'c1', status: 'approved', headline: 'h',
      layout: ['a', 'b'], palette: ['ink'], pagePicture: { prompt: 'p' } }];
    assert.equal(conceptFingerprint(set), marketingConceptFingerprint(set));
  });
