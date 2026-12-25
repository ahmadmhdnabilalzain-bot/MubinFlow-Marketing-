process.env.MF_USAGE_SERVICE ??= 'website';
// The client's agreed concept adjustment reaches the order file through
// the flow's own amend (LEDGER 4rq, 4rn): word for word, once, not a
// round, and after the pick only for the picked concept. Planted faults.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { adjustedIds, roundsUsed } from './lib/concept-more.mjs';
import { amendmentsOf } from './lib/visual-flow-amend.mjs';
import { adjustmentOn, takeAdjustments } from
  './lib/concept-adjust-bridge.mjs';

const rec = (n, concept, change, said = 'Yes, go ahead') => ({
  client: 'bakery-one', jobNumber: 'C-0001-J001', n, kind: 'concept-adjust',
  concept, change, said, by: { kind: 'client', id: 'owner' },
  at: '2026-12-20T09:00:00.000Z' });
const rig = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(path.join(dir, 'intake.txt'), 'A family bakery.');
  fs.writeFileSync(file, JSON.stringify({ client: 'bakery-one', orderId: 'o1',
    brand: { kind: 'existing' }, orderVersion: 1, signed: [],
    languages: ['en', 'ar'],
    intake: { kind: 'form', file: path.join(dir, 'intake.txt') },
    records: [] }));
  return file;
};
const order = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const CHANGE = 'Keep the hands and flour, make it a family kitchen';

test('the agreed adjustment is put on the order, word for word', async () => {
  const f = rig();
  const r = await takeAdjustments(f, [rec(1, 'c2', CHANGE)]);
  assert.deepEqual(r, [{ n: 1, status: 'taken' }]);
  const [m] = amendmentsOf(order(f));
  assert.equal(m.said, 'Yes, go ahead');
  assert.deepEqual(m.changes, [{ kind: 'concept-adjust', action: 'change',
    name: 'c2', to: CHANGE }]);
  assert.deepEqual(adjustedIds(order(f)), ['c2']);
  assert.equal(roundsUsed(order(f)), 0, 'not a revision round');
});

test('a second look files nothing twice', async () => {
  const f = rig();
  await takeAdjustments(f, [rec(1, 'c2', CHANGE)]);
  const again = await takeAdjustments(f, [rec(1, 'c2', CHANGE)]);
  assert.deepEqual(again, [{ n: 1, status: 'had' }]);
  assert.equal(amendmentsOf(order(f)).length, 1);
});

test('planted: a changed word is another adjustment, not the same', () => {
  const f = rig();
  const o = { amendments: [{ said: 'Yes, go ahead', changes: [{
    kind: 'concept-adjust', action: 'change', name: 'c2', to: CHANGE }] }] };
  assert.equal(adjustmentOn(o, rec(1, 'c2', CHANGE)), true);
  assert.equal(adjustmentOn(o, rec(1, 'c2', CHANGE + '!')), false);
  assert.equal(adjustmentOn(o, rec(1, 'c3', CHANGE)), false);
  assert.equal(order(f).amendments, undefined);
});

test('after the lock only the picked concept may be adjusted', async () => {
  const f = rig();
  const r = await takeAdjustments(f, [rec(1, 'c3', 'other change'),
    rec(2, 'c2', CHANGE)], 'c2');
  assert.deepEqual(r, [{ n: 1, status: 'outside' },
    { n: 2, status: 'taken' }]);
  assert.deepEqual(adjustedIds(order(f)), ['c2']);
});

test('planted: the flow\'s own checks refuse a bad adjustment', async () => {
  const f = rig();
  const code = process.exitCode;
  const r = await takeAdjustments(f, [rec(1, 'two words', CHANGE),
    rec(2, 'c2', ' ')]);
  assert.deepEqual(r.map((x) => x.status), ['refused', 'refused']);
  assert.equal(order(f).amendments, undefined);
  assert.equal(process.exitCode, code, 'a refusal does not fail the job');
});

test('adjustments are taken oldest first', async () => {
  const f = rig();
  await takeAdjustments(f, [rec(2, 'c4', 'second change'),
    rec(1, 'c2', CHANGE)]);
  assert.deepEqual(amendmentsOf(order(f)).map((m) => m.changes[0].name),
    ['c2', 'c4']);
});

// LEDGER 4yc: a website order has no pick change window, so the line is
// the pick itself, not a lock time after it
test('the order port takes them: before the pick any, after it the '
  + 'pick\'s (LEDGER 4yc)',
  async () => {
    const { websiteOrderPort } = await import(
      './lib/website-order-port.mjs');
    const f = rig();
    const o = order(f);
    fs.writeFileSync(f, JSON.stringify({ ...o, job: 'client', pictures: 5,
      jobNumber: 'C-0001-J001', shortlist: ['c1', 'c2', 'c3', 'c4', 'c5'],
      signed: ['website-concept', 'website-concept-pictures'],
      records: [{ artifact: 'council-record' }, { artifact:
        'website-concept' }, { artifact: 'concept-preview' },
      { artifact: 'website-concept-pictures' }] }));
    const list = [rec(1, 'c3', 'warmer')];
    const clock = { at: '2026-12-20T08:01:00.000Z' };
    const pick = { client: 'bakery-one', jobNumber: 'C-0001-J001',
      pick: 'c2', order: ['c2', 'c1', 'c3', 'c4', 'c5'], comments: '',
      by: { name: 'Noor', role: 'client' }, firstAt:
        '2026-12-20T08:00:00.000Z', lockedAt: '2026-12-20T08:05:00.000Z',
      changes: 0, at: '2026-12-20T08:00:00.000Z' };
    let filed = null;
    const picks = { now: () => clock.at, read: async () => filed,
      adjustments: async () => list };
    const port = websiteOrderPort('bakery-one', { 'bakery-one': f }, {},
      false, {}, picks);
    await port.state('bakery-one', 'bakery-one');
    assert.deepEqual(adjustedIds(order(f)), ['c3'], 'before the pick');
    filed = pick;
    list.push(rec(2, 'c4', 'cooler'), rec(3, 'c2', CHANGE));
    // still inside the old five minutes: the pick counts at once
    await port.state('bakery-one', 'bakery-one');
    assert.deepEqual(adjustedIds(order(f)), ['c3', 'c2'], 'c4 is outside');
    assert.equal(order(f).picks[0].pick, 'c2');
  });
