// A website document that only our seats signed goes back to waiting for
// the client, or is made again, so no build is left refused with nobody
// to fix it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { requeueUnapproved } from './lib/site-requeue.mjs';
import { siteApproval } from './lib/site-approval.mjs';

const BRIEF = 'website-brief';
function orderOf(records, more = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'requeue-'));
  const doc = path.join(dir, 'brief.json');
  fs.writeFileSync(doc, JSON.stringify({ envelope: { version: 3 },
    body: {} }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ signed: [BRIEF, 'other'],
    awaiting: [], records: records(doc), ...more }));
  return { file, doc, read: () => JSON.parse(fs.readFileSync(file)) };
}
const make = (doc) => ({ artifact: BRIEF, kind: 'make', files: [doc] });
const seat = { artifact: BRIEF, kind: 'sign-off', role: 'account-manager' };
const client = { artifact: BRIEF, kind: 'sign-off', role: 'client',
  typed: 'yes', at: '2026-12-22T10:00:00+04:00' };

test('seat-signed and not waiting: it waits for the client again', () => {
  const o = orderOf((doc) => [make(doc), seat]);
  requeueUnapproved(o.file);
  const order = o.read();
  assert.deepEqual(order.signed, ['other']);
  assert.equal(order.awaiting[0].version, 3);
  assert.equal(path.resolve(order.awaiting[0].doc), o.doc);
  assert.ok(siteApproval(order).due.some((d) => d.artifact === BRIEF));
});

test('with no filed document it is taken off, to be made again', () => {
  const o = orderOf(() => [seat]);
  requeueUnapproved(o.file);
  assert.deepEqual([o.read().signed, o.read().awaiting], [['other'], []]);
});

test('a hand edit is made again, never put to the client', () => {
  const o = orderOf((doc) => [{ ...make(doc), handEdited: ['brief.json'] },
    seat]);
  requeueUnapproved(o.file);
  assert.deepEqual([o.read().signed, o.read().awaiting], [['other'], []]);
});

test('what the client approved, or what waits, is left alone', () => {
  for (const more of [{}, { awaiting: [{ artifact: BRIEF, version: 1 }] }]) {
    const o = orderOf((doc) => [make(doc), client], more);
    const before = fs.readFileSync(o.file, 'utf8');
    requeueUnapproved(o.file);
    assert.equal(fs.readFileSync(o.file, 'utf8'), before);
  }
});
