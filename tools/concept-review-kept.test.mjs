// A version of the concept the managing director has already reviewed is
// not reviewed, and paid for, again when a stopped `make` is run again.
// Scripted sessions through the real tool host; nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { paidReview } from './lib/concept-review-kept.mjs';
import { inOrder, session } from './lib/make-testkit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import { good, keptOf, make, prepare, versioned }
  from './lib/concept-flow-kit.mjs';

process.env.MAKE_TEST_UNCHECKED = '1';

const submit = (input) => session(async (r) => {
  await r.dispatch('artifact_submit', input());
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

test('a stopped run buys no second review of one version', async () => {
  const w = await prepare('rv-kept');
  const asks = scriptedAsk(['approved', 'approved']);
  const one = versioned(good(w, await keptOf()));
  const before = fs.readFileSync(w.file, 'utf8');
  const first = await make(w, {}, inOrder(submit(one)), asks.ask);
  assert.equal(first.code, 0, first.out);
  // stopped before the record was filed: the store keeps the document
  fs.writeFileSync(w.file, before);
  const paid = asks.seen.length;
  const again = await make(w, {}, inOrder(submit(one)), asks.ask);
  assert.equal(again.code, 0, again.out);
  assert.deepEqual(asks.seen.slice(paid).map((t) => t.slice(0, 60)), []);
});

test('a stopped run of any order takes up its approved review: nothing '
  + 'is judged again', async () => {
  const w = await prepare('rv-taken-up');
  const order = JSON.parse(fs.readFileSync(w.file, 'utf8'));
  order.freshEyes = { sector: ['software'], offer: ['system'] };
  const before = `${JSON.stringify(order, null, 2)}\n`;
  fs.writeFileSync(w.file, before);
  const kept = await keptOf();
  const one = versioned(good(w, kept));
  const fine = JSON.stringify(Object.fromEntries(kept.slice(0, 5).map((c) =>
    [c.id, { sector: 'Software', offer: 'business systems' }])));
  const asks = scriptedAsk(['approved', 'approved']);
  const read = [];
  const ask = (q) => {
    if (!/^Below are the first screens/.test(q.task)) return asks.ask(q);
    read.push(q.task);
    return Promise.resolve({ text: fine, costUsd: 0.01, model: 'x' });
  };
  const first = await make(w, {}, inOrder(submit(one)), ask);
  assert.equal(first.code, 0, first.out);
  fs.writeFileSync(w.file, before);
  const paid = [read.length, asks.seen.length];
  const again = await make(w, {}, inOrder(submit(one)), ask);
  assert.equal(again.code, 0, again.out);
  assert.deepEqual([read.length, asks.seen.length], paid);
});

test('the same document under changed direction is reviewed anew', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reviewed-'));
  const abs = path.join(dir, 'review.md');
  fs.writeFileSync(abs, 'Approved.');
  const record = { envelope: { version: 1 }, body: { a: 1, b: 2 } };
  const told = ['warm and plain', { sector: 'food' }];
  const ask = (t, r = record) => paidReview(dir, 'concept', r, t);
  ask(told).keep({ abs });
  assert.equal(ask(told).had?.abs, abs);
  const reordered = { ...record, body: { b: 2, a: 1 } };
  assert.equal(ask(told, reordered).had?.abs, abs);
  assert.equal(ask(['cold and formal', told[1]]).had, undefined);
});
