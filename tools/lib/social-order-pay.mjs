// How a social content order learns it is paid (LEDGER 4re, 4qx): only
// through a Stripe event that passes the real verify path of
// packages/pay-stripe (the signature of the exact bytes, within the
// tolerance, then the event's own fields). Nothing a person types and
// no flag marks an order paid. `fakeEvent` makes a signed test-mode
// event the way Stripe's signing does, for the live run's HTTP edge.
import { createHmac } from 'node:crypto';
import { register } from 'tsx/esm/api';

register();

const { eventOf, signatureOk } = await import(new URL(
  '../../packages/pay-stripe/src/index.ts', import.meta.url).href);
const { paymentRecord } = await import(new URL(
  '../../packages/signup/src/callback.ts', import.meta.url).href);

/** A signed `checkout.session.completed` body and its header. */
export function fakeEvent({ client, order, amount, secret, nowMs, id }) {
  const body = JSON.stringify({ id: `evt_${id}`,
    type: 'checkout.session.completed',
    data: { object: { id: `cs_test_${id}`, payment_status: 'paid',
      amount_total: amount, currency: 'aed',
      metadata: { client, order } } } });
  const t = Math.floor(nowMs / 1000);
  const v1 = createHmac('sha256', secret).update(`${t}.${body}`)
    .digest('hex');
  return { body, header: `t=${t},v1=${v1}` };
}

/** The order a verified event pays, or why not. `expect` names the
 * client and order the event must be for. */
export function confirmPayment({ body, header, secret, nowMs, expect }) {
  if (!signatureOk({ body, header, secret, nowMs, toleranceSecs: 300 })) {
    return { ok: false, why: 'not signed by Stripe, or too old' };
  }
  const r = eventOf(body);
  if (!r.ok) return { ok: false, why: r.message };
  const e = r.event;
  if (e.kind !== 'paid') return { ok: false, why: `event is ${e.kind}` };
  if (e.client !== expect.client || e.period !== expect.order) {
    return { ok: false, why: 'the event is for another order' };
  }
  return { ok: true, event: e };
}

/** A payment for a test or a scenario (Stripe TEST mode: no real
 * charge, LEDGER 4qx): a test event signed with the test secret, run
 * through the real `confirmPayment`, and the record the sign-up
 * call-back's own builder makes from it. Nothing writes `paid` by hand:
 * a refused event throws, and no record exists. */
export function testPayment({ client, order, amount, id,
  secret = 'whsec_test_secret', nowMs = Date.now() }) {
  const e = fakeEvent({ client, order, amount, secret, nowMs, id });
  const r = confirmPayment({ body: e.body, header: e.header, secret, nowMs,
    expect: { client, order } });
  if (!r.ok) throw new Error(`the test payment was refused: ${r.why}`);
  return paymentRecord(order, { id: r.event.id,
    amountFils: r.event.amount }, new Date(nowMs).toISOString());
}
