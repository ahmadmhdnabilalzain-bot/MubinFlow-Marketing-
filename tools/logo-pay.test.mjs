import assert from 'node:assert/strict';
import test from 'node:test';
import { paidBy, payPort, signedEvent } from './lib/logo-pay.mjs';

const want = { client: 'cafe', order: 'logo-1', amount: 150000 };
const ev = (o = {}) => signedEvent({ client: 'cafe', order: 'logo-1',
  amount: 150000, ...o });

test('a session is made for the full amount, no deposit', async () => {
  const { pay, asked } = payPort();
  const r = await pay.create({ client: 'cafe', period: 'logo-1',
    email: 'owner@cafe.test', idempotencyKey: 'k1', amount: 150000,
    lines: [{ quantity: 1, unit: 150000, description: 'Logo and kit' }],
    successUrl: 'https://x.test/ok', cancelUrl: 'https://x.test/no' });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(asked.length, 1);
  const f = new URLSearchParams(asked[0].body);
  assert.equal(f.get('line_items[0][price_data][unit_amount]'), '150000');
  assert.equal(f.get('metadata[order]'), 'logo-1');
});
test('a signed event for this order pays it, once', async () => {
  const { pay } = payPort();
  const seen = new Set();
  const a = await paidBy(pay, ev(), want, seen);
  assert.equal(a.paid, true);
  const b = await paidBy(pay, ev(), want, seen);
  assert.equal(b.paid, false);
  assert.match(b.why, /already applied/);
});
test('a forged signature pays nothing', async () => {
  const { pay } = payPort();
  const r = await paidBy(pay, signedEvent({ client: 'cafe',
    order: 'logo-1', amount: 150000 }, 'whsec_wrong'), want, new Set());
  assert.equal(r.paid, false);
  assert.match(r.why, /bad-signature/);
});
test('an event for another order, or too little, pays nothing', async () => {
  const { pay } = payPort();
  assert.equal((await paidBy(pay, ev({ order: 'logo-2' }), want,
    new Set())).paid, false);
  assert.equal((await paidBy(pay, ev({ amount: 100 }), want,
    new Set())).paid, false);
});
test('an old event is refused (replay outside the tolerance)', async () => {
  const { pay } = payPort();
  const old = signedEvent({ client: 'cafe', order: 'logo-1',
    amount: 150000 }, undefined, Date.now() - 3_600_000);
  assert.equal((await paidBy(pay, old, want, new Set())).paid, false);
});
