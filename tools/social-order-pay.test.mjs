// A social order is paid only by a verified Stripe event (4re, 4qx);
// each planted fault must be refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { confirmPayment, fakeEvent } from './lib/social-order-pay.mjs';

const secret = 'whsec_test_secret';
const nowMs = Date.parse('2026-12-21T10:00:00Z');
const expect = { client: 'dune-bakery', order: 'o-1' };
const make = (o = {}) => fakeEvent({ client: 'dune-bakery', order: 'o-1',
  amount: 90000, secret, nowMs, id: '1', ...o });
const run = (e, o = {}) => confirmPayment({ ...e, secret, nowMs, expect,
  ...o });

test('a signed event for the order pays it', () => {
  assert.equal(run(make()).ok, true);
});
test('planted: a wrong secret is refused', () => {
  assert.equal(run(make({ secret: 'whsec_other' })).ok, false);
});
test('planted: a body changed after signing is refused', () => {
  const e = make();
  assert.equal(run({ ...e, body: e.body.replace('90000', '1') }).ok, false);
});
test('planted: no signature, or an old one, is refused', () => {
  assert.equal(run({ ...make(), header: '' }).ok, false);
  assert.equal(run(make(), { nowMs: nowMs + 3_600_000 }).ok, false);
});
test('planted: another client or order cannot pay this one', () => {
  assert.equal(run(make({ client: 'olive-cafe' })).ok, false);
  assert.equal(run(make({ order: 'o-2' })).ok, false);
});
