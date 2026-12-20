// How a social content order learns it is paid (LEDGER 4re, 4qx): only
// through a Stripe event that passes the real verify path of
// packages/pay-stripe (the signature of the exact bytes, within the
// tolerance, then the event's own fields). Nothing a person types and
// no flag marks an order paid. `fakeEvent` makes a signed test-mode
// event the way Stripe's signing does, for the live run's HTTP edge.
import { createHmac } from 'node:crypto';
import { eventOf, signatureOk } from '../../packages/pay-stripe/src/index.ts';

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
