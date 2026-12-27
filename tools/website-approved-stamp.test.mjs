// An approval is of one build. A build made again since was never seen:
// it goes back to review and to the client, and never goes out before.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { releaseProblems } from './lib/build-match.mjs';
import { buildRecordOf } from './lib/build-folder.mjs';
import { takeClientActs } from './lib/pick-lock.mjs';
import { stateOf } from './lib/website-state.mjs';

const built = (finished) => ({ artifact: 'website-build',
  buildDir: 'build', finished });
const order = { orderId: 'D-1', signed: ['website-build'], intake: {},
  records: [built('t1')] };
const stamp = (o) => buildRecordOf(o).stamp;
const passed = (o) => ({ record: stamp(o), outcome: 'pass' });
const approved = { ...order, approved: { at: 't', stamp: stamp(order) },
  pageReviews: [passed(order)] };
const rebuilt = { ...approved, records: [built('t1'), built('t2')] };

test('the approved build, reviewed, goes to hand-over as before', () => {
  assert.equal(stateOf(approved, '/no/order.json').step, 'hosting');
  assert.deepEqual(releaseProblems(approved), []);
});

test('a build made again, never reviewed, goes back to review', () => {
  assert.equal(stateOf(rebuilt, '/no/order.json').step, 'bar-compare');
  assert.notDeepEqual(releaseProblems(rebuilt), []);
});

test('reviewed again, it waits for the client\'s approval of it', () => {
  const seen = { ...rebuilt, pageReviews: [passed(rebuilt)] };
  assert.notEqual(stateOf(seen, '/no/order.json').step, 'hosting');
  assert.notDeepEqual(releaseProblems(seen), []);
  const yes = { ...seen, approved: { at: 'u', stamp: stamp(rebuilt) } };
  assert.equal(stateOf(yes, '/no/order.json').step, 'hosting');
  assert.deepEqual(releaseProblems(yes), []);
});

test('an approval does not beat a review that is due or failed', () => {
  for (const pageReviews of [[], [{ ...passed(order), outcome: 'fail' }]]) {
    const due = { ...approved, pageReviews };
    assert.equal(stateOf(due, '/no/order.json').step, 'bar-compare');
    assert.notDeepEqual(releaseProblems(due), []);
  }
});

test('the client\'s later approval replaces one of an older build', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stamp-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), 'two');
  const at = (n) => `2026-12-0${n}T10:00:00Z`;
  const records = [built(at(1)), built(at(2))];
  fs.writeFileSync(file, JSON.stringify({ ...order, records,
    approved: { at: at(1), version: 2, stamp: stamp(order) } }));
  takeClientActs(file, { approval: { at: at(3), version: 2,
    approvedBy: { name: 'Client' } } });
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(got.approved.stamp, stamp({ records }));
  fs.rmSync(dir, { recursive: true });
});

test('an approval naming no build says so in one row, not in silence', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stamp-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), 'one');
  const at = (n) => `2026-12-0${n}T10:00:00Z`;
  const old = { at: at(2), version: 1, approvedBy: { name: 'Client' } };
  fs.writeFileSync(file, JSON.stringify({ ...order, records:
    [built(at(1))], approved: { at: at(2), version: 1 } }));
  const rows = () => (JSON.parse(fs.readFileSync(file, 'utf8')).approvals
    ?? []).filter((r) => r.kind === 'held');
  takeClientActs(file, { approval: old });
  takeClientActs(file, { approval: old });
  assert.equal(rows().length, 1);
  assert.match(rows()[0].why, /approve this version again/);
  takeClientActs(file, { approval: { ...old, at: at(3) } });
  assert.deepEqual(rows(), []);
  fs.rmSync(dir, { recursive: true });
});
