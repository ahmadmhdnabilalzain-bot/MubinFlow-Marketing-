// The provider's call-back: verified first, acted on once. A paid
// event opens the order and issues its invoice; a failed one holds
// spending work and tells the client. The same event twice does
// nothing the second time; a forged one does nothing at all.
import type { Book, Order } from "./book";
import { ensureInvoice, type Supplier } from "./invoice";
import type { PayEvent, PayPort } from "./pay";
import { refuse, type R } from "./result";

export type CallbackCode = "bad-signature" | "bad-event" | "not-connected"
  | "timeout" | "declined" | "bad-input" | "provider-refused"
  | "unknown-session" | "amount-mismatch" | "not-for-us";

export type CallbackDeps = {
  book: Book; pay: PayPort; supplier: Supplier; now: () => Date;
  /** LEDGER 4rp: called once, at the moment the verified event opens
   * the order, to start the concept run at once: no tick to wait for,
   * no person, no cancel window. Never called for a repeat event, a
   * forged one or a failed payment. */
  onPaid?: (order: Order) => Promise<void>;
};

/** `applied` is false when the event had been handled before. */
export async function handleCallback(d: CallbackDeps, body: string,
  signature: string): Promise<R<{ applied: boolean }, CallbackCode>> {
  const v = await d.pay.verify(body, signature, d.now().getTime());
  if (!v.ok) return v;
  const e = v.event;
  const o = (await d.book.orders(e.client))
    .find((x) => x.session === e.session);
  if (!o) return refuse("unknown-session", "No order for this event.");
  if (e.amount !== o.grossFils - o.creditFils || e.currency !== "AED") {
    return refuse("amount-mismatch", "The sum is not the one asked.");
  }
  const at = d.now().toISOString();
  const next = e.kind === "paid" ? paid(o, at, e.invoice)
    : o.state === "paid" ? o : failed(o, at);
  const first = await d.book.settle({ id: e.id, client: e.client,
    order: o.id, kind: e.kind, amountFils: e.amount, at }, next);
  const now = (await d.book.order(e.client, o.id)) ?? next;
  if (now.state === "paid" && !now.invoice) {
    const inv = await ensureInvoice({ book: d.book,
      supplier: d.supplier, order: now, at });
    if (inv) await d.book.saveOrder({ ...now, invoice: inv.number });
  }
  // only the event that opened the order starts its work
  if (first && o.state !== "paid" && now.state === "paid" && d.onPaid) {
    await d.onPaid(now);
  }
  return { ok: true, applied: first };
}

const paid = (o: Parameters<Book["saveOrder"]>[0], at: string,
  invoice?: PayEvent["invoice"]) =>
  o.state === "paid" ? (invoice && !o.providerInvoice
    ? { ...o, providerInvoice: invoice } : o)
    : { ...o, state: "paid" as const, paidAt: at,
    ...(invoice ? { providerInvoice: invoice } : {}),
    notices: [...o.notices, { kind: "paid" as const, at,
      text: "Payment received. Your work has opened." }] };

const failed = (o: Parameters<Book["saveOrder"]>[0], at: string) =>
  ({ ...o, state: "payment-failed" as const,
    notices: [...o.notices, { kind: "payment-failed" as const, at,
      text: "Your payment did not go through. Work that spends is on "
        + "hold until it does." }] });

/** What an order file holds for a payment (LEDGER 4qx): made here and
 * nowhere else, from an event the provider signed and the call-back
 * verified. Only this builder writes `paid: true`, and only for a sum
 * above nothing: an amount of 0 or less (or one that is not a number)
 * is recorded as not paid. The order file's own gate reads it as the
 * payment of the order it names. */
export type PaymentRecord = { order: string; paid: boolean; event: {
  id: string; amount: number; currency: "AED"; at: string } };

export function paymentRecord(order: string, event: { id: string;
  amountFils: number }, at: string): PaymentRecord {
  return { order, paid: event.amountFils > 0, event: { id: event.id,
    amount: event.amountFils, currency: "AED", at } };
}
