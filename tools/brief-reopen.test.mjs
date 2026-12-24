// A newer signed brief reopens what was made from the older one: the
// site must not be built, or launched, on a brief the client replaced.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { approvedBefore, builtFromOlder, reopenForNewBrief }
  from './lib/brief-reopen.mjs';
import { openMakeHost } from './lib/make-util.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';

register();

const make = (a) => ({ artifact: a, kind: 'make' });
const KEPT = ['client-brief', 'website-concept',
  'website-concept-pictures'];
const REMADE = ['website-brief', 'website-copy', 'website-visuals',
  'website-design', 'website-build'];
const setup = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reopen-'));
  const file = path.join(dir, 'order.json');
  const all = [...KEPT, ...REMADE];
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify(signedIntake()));
  const order = { client: 'demo-bakery', orderVersion: 1,
    intake: { kind: 'chat', file: intake }, records: all.map(make),
    signed: all, awaiting: [{ artifact: 'website-copy', version: 4 }] };
  fs.writeFileSync(file, JSON.stringify(order));
  return { file, order };
};
test('a newer brief reopens the documents and the build', async () => {
  const { file, order: o } = setup();
  const w = await openMakeHost(file, o);
  try { await reopenForNewBrief(w, file, o); } finally { await w.close(); }
  assert.deepEqual(o.signed, KEPT);
  assert.deepEqual(o.records.map((r) => r.artifact), KEPT);
  assert.deepEqual(o.awaiting, []);
  assert.equal(o.remakes.length, REMADE.length);
});

test('a document from an older brief is not reused', () => {
  const doc = { record: { envelope: { builtFrom: [
    { artifact: 'client-brief', version: 9 }] } } };
  assert.equal(builtFromOlder(doc, { 'client-brief': 10 }), true);
  assert.equal(builtFromOlder(doc, { 'client-brief': 9 }), false);
  assert.equal(builtFromOlder(null, { 'client-brief': 9 }), false);
  // the copy names the Arabic sheet, not the brief
  const copy = { record: { envelope: { builtFrom: [
    { artifact: 'arabic-brand-sheet', version: 2 }] } } };
  assert.equal(builtFromOlder(copy, { 'arabic-brand-sheet': 3 }), true);
});

test('an amendment is a brief over one the client approved', async () => {
  const doc = (version, clientApproval) => ({ version, record: { envelope:
    { artifact: 'client-brief', version, ...(clientApproval
      ? { clientApproval } : {}) }, body: {} } });
  const w = (docs) => ({ client: 'demo-bakery', store: { list: async (c, k,
    want) => ({ ok: true, records: docs.filter((d) => want(d.record)) }) } });
  assert.equal(await approvedBefore(w([doc(1), doc(2, { name: 'o' })]), 3),
    true);
  assert.equal(await approvedBefore(w([doc(1), doc(2)]), 3), false);
  assert.equal(await approvedBefore(w([doc(1, { name: 'o' })]), 1), false);
});
