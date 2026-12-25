// The row that tells the account manager a ruled document is held (4rd):
// filed only when the talk is really held, gone once it is not, and an old
// row never stops a later hold from being told.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { held } from './lib/talk-ruling.mjs';
import { ruledOrder, run } from './lib/site-ruled-order-testkit.mjs';

const rows = (got) => (got.order.approvals ?? [])
  .filter((r) => r.kind === 'held' && r.matter === got.talk.id);

/** A row left by an earlier hold of the same talk and seat. */
const old = (o, talk) => {
  const order = JSON.parse(fs.readFileSync(o.file, 'utf8'));
  order.approvals = [...(order.approvals ?? []), { kind: 'held',
    order: order.jobNumber, matter: talk.id, seat: talk.to,
    to: 'account-manager', why: 'An old hold.',
    at: '2026-12-01T00:00:00Z' }];
  fs.writeFileSync(o.file, JSON.stringify(order));
};

test('a run that dies with a try left files no row', async () => {
  const o = await ruledOrder();
  const first = run(o, 'die');
  assert.ok(!held(first.talk));
  assert.deepEqual(rows(first), []);
});

test('the row goes when the talk succeeds', async () => {
  const o = await ruledOrder();
  old(o, run(o, 'die').talk);
  const got = run(o, 'yes');
  assert.ok(got.talk.acted);
  assert.deepEqual(rows(got), []);
});

test('an old row does not swallow a later hold', async () => {
  const o = await ruledOrder();
  old(o, run(o, 'die').talk);
  run(o, 'no');
  const got = run(o, 'no');
  assert.ok(held(got.talk));
  assert.equal(rows(got).length, 1);
  assert.doesNotMatch(rows(got)[0].why, /old hold/i);
});
