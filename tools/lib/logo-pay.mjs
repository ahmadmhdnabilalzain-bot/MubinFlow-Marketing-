// Payment of a logo order by a verified Stripe test event (LEDGER 4re,
// 4rj, 4qx): no one marks an order paid. The order is paid only when a
// call-back that Stripe signed passes the real adapter's check
// (packages/pay-stripe), names this client and this order, and carries
// the full amount. Test mode only: made-up keys, a recorded HTTP seam,
// no network and no real money. The product's own price table is
// empty (4qq), so the amount here is the one a run names.
import './logo-tsx.mjs';
import { createHmac } from 'node:crypto';
import { register } from 'tsx/esm/api';

register();

const { paymentRecord } = await import(new URL(
  '../../packages/signup/src/callback.ts', import.meta.url).href);
const PAY = await import(new URL('../../packages/pay-stripe/src/index.ts',
  import.meta.url).href);
export const TEST_KEY = 'sk_test_made_up_for_a_run';
export const TEST_HOOK = 'whsec_test_made_up_for_a_run';

export function payPort() {
  const asked = [];
  const pay = PAY.stripePay({ key: async () => TEST_KEY,
    webhookSecret: async () => TEST_HOOK, http: async (r) => {
      asked.push(r);
      return { status: 200, body: JSON.stringify({ id: 'cs_test_logo_1',
        url: 'https://checkout.stripe.test/c/cs_test_logo_1' }) };
    } });
  return { pay, asked };
}

/** A body Stripe would send, and its signature header under `secret`. */
export function signedEvent(o, secret = TEST_HOOK, at = Date.now()) {
  const body = JSON.stringify({ id: o.id ?? 'evt_test_logo_1',
    type: 'checkout.session.completed', data: { object: {
      id: 'cs_test_logo_1', payment_status: 'paid',
      amount_total: o.amount, currency: 'aed',
      metadata: { client: o.client, order: o.order } } } });
  const t = Math.floor(at / 1000);
  const v1 = createHmac('sha256', secret).update(`${t}.${body}`)
    .digest('hex');
  return { body, header: `t=${t},v1=${v1}` };
}

/** Whether a call-back pays this order; each event pays at most once.
 * `seen` is the set of event ids already applied. */
export async function paidBy(pay, call, want, seen, nowMs = Date.now()) {
  const r = await pay.verify(call.body, call.header, nowMs);
  if (!r.ok) return { paid: false, why: `${r.code}: ${r.message}` };
  const e = r.event;
  if (e.client !== want.client || e.period !== want.order) {
    return { paid: false, why: 'the event is for another order' };
  }
  if (e.amount < want.amount || e.currency !== 'AED') {
    return { paid: false, why: 'the amount paid is less than the order' };
  }
  if (seen.has(e.id)) return { paid: false, why: 'event already applied' };
  seen.add(e.id);
  const rec = paymentRecord(want.order, { id: e.id,
    amountFils: e.amount }, new Date(nowMs).toISOString());
  return { paid: rec.paid, event: e.id, record: rec };
}
