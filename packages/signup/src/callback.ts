// The provider's call-back: verified first, acted on once. A paid
// event opens the order and issues its invoice; a failed one holds
// spending work and tells the client. The same event twice does
// nothing the second time; a forged one does nothing at all.
import type { Book, Order } from "./book";
import { atPageSum, holding, pageDiffers, secondsOf, serviceDiffers,
  twice, type Owed } from "./held";
import { ensureInvoice, type Supplier } from "./invoice";
import type { PayEvent, PayPort } from "./pay";
import { refuse, type R } from "./result";

export type CallbackCode = "bad-signature" | "bad-event" | "not-connected"
  | "timeout" | "declined" | "bad-input" | "provider-refused"
  | "unknown-session" | "amount-mismatch" | "not-for-us";

export type CallbackDeps = {
  book: Book; pay: PayPort; supplier: Supplier; now: () => Date;
  /** LEDGER 4rp: called when the verified event opens the order, to
   * start the concept run at once: no tick to wait for, no person, no
   * cancel window. Called again by a repeat only while the order has
   * no `startedAt` (the first call threw), so it must keep one start
   * for one order. Never for a forged event or a failed payment. */
  onPaid?: (order: Order) => Promise<void>;
  /** What the client still owes an order: asked as money arrives, and
   * again before held money starts the work. */
  owed?: (order: Order) => Promise<Owed | undefined>;
  /** Money was taken and is held: the team hears, once. */
  onHeld?: (order: Order) => Promise<void>;
};

/** `applied` is false when the event had been handled before. */
export async function handleCallback(d: CallbackDeps, body: string,
  signature: string): Promise<R<{ applied: boolean }, CallbackCode>> {
  const v = await d.pay.verify(body, signature, d.now().getTime());
  if (!v.ok) return v;
  return applyPayEvent(d, v.event);
}

/** Acts on an event already verified: from a signed call-back, or read
 * from the provider by the runner's own pass. */
export async function applyPayEvent(d: CallbackDeps, e: PayEvent):
Promise<R<{ applied: boolean }, CallbackCode>> {
  const found = await orderOf(d.book, e);
  if (!found) return refuse("unknown-session", "No order for this event.");
  const { order: o, current } = found;
  if (found.closed) return onClosedPage(d, o, e);
  const due = o.grossFils - o.creditFils;
  if (e.currency !== "AED" || (current && e.amount !== due)) {
    return refuse("amount-mismatch", "The sum is not the one asked.");
  }
  const at = d.now().toISOString();
  // one page is one payment, however many events tell of it
  const again = e.kind === "paid" && taken(o, e.session);
  // the same page held already: a repeat changes nothing
  if (o.held?.session === e.session) {
    await finishPaid(d, o.client, o.id);
    return { ok: true, applied: false };
  }
  const hold = e.kind === "paid" && o.state !== "paid"
    ? await holdFor(d, o, e.session) : undefined;
  const first = again ? false : await d.book.settle({ id: e.id,
    client: e.client, order: o.id, kind: e.kind, amountFils: e.amount,
    at }, (now) => hold && now.state !== "paid"
      ? holding(now, e, at, hold.owed) : nextOf(now, e, at));
  if (hold && first && !o.held) await tellHeld(d, o);
  else if (e.kind === "paid") await finishPaid(d, o.client, o.id);
  if (first) await tellSecond(d, o, e.session);
  return { ok: true, applied: first };
}

/** Why this payment may not start the work, if it may not. */
async function holdFor(d: CallbackDeps, o: Order, session: string):
Promise<{ owed: Owed | undefined } | undefined> {
  if (o.held) return { owed: undefined };
  const owed = await d.owed?.(o);
  return owed || pageDiffers(o, session) ? { owed } : undefined;
}

/** A payment on top of another: our team hears of it. */
async function tellSecond(d: CallbackDeps, o: Order, session: string) {
  const now = await d.book.order(o.client, o.id);
  if (now && secondsOf(now).some((x) => x.session === session)) {
    await d.onHeld?.(now);
  }
}

async function tellHeld(d: CallbackDeps, o: Order) {
  await d.onHeld?.((await d.book.order(o.client, o.id)) ?? o);
}

/** Money held for missing answers opens the order once they are in. */
async function release(d: CallbackDeps, o: Order, at: string) {
  const h = o.held;
  if (!h?.missing || h.amountFils !== o.grossFils - o.creditFils
    || pageDiffers(o, h.session) || await d.owed?.(o)) return;
  await d.book.amend(o.client, o.id, (now) => now.held ? paid(
    { ...now, held: undefined }, at) : {});
}

/** The order of an event: by its page, else (a page made before the
 * order was priced again) by the signed order id, for money only. */
async function orderOf(book: Book, e: PayEvent):
Promise<{ order: Order; current: boolean; closed?: boolean } | null> {
  const all = await book.orders(e.client);
  const onPage = all.find((x) => x.session === e.session);
  if (onPage) return { order: onPage, current: true };
  const named = all.find((x) => x.id === e.period);
  if (named?.closedPages?.includes(e.session)) {
    return { order: named, current: false, closed: true };
  }
  return named && e.kind === "paid"
    ? { order: named, current: false } : null;
}

/** A page we closed: its expiry is expected; money that lands on it all
 * the same is recorded for our team and pays for no work. */
async function onClosedPage(d: CallbackDeps, o: Order, e: PayEvent):
Promise<R<{ applied: boolean }, CallbackCode>> {
  if (e.currency !== "AED") {
    return refuse("amount-mismatch", "The sum is not the one asked.");
  }
  if (e.kind !== "paid" || taken(o, e.session)) {
    return { ok: true, applied: false };
  }
  // the client switched service: hold it, ask for nothing more
  if (o.state !== "paid" && !o.held && serviceDiffers(o, e.session)) {
    return holdOld(d, o, e);
  }
  // the page was closed for an answer that is still owed: keep the money
  const due = o.grossFils - o.creditFils;
  if (o.state !== "paid" && !o.held && e.amount === due
    && !pageDiffers(o, e.session)) {
    const owed = await d.owed?.(o);
    if (owed) {
      const at = d.now().toISOString();
      const first = await d.book.settle({ id: e.id, client: e.client,
        order: o.id, kind: "paid", amountFils: e.amount, at },
      (now) => holding(now, e, at, owed));
      if (first) await tellHeld(d, o);
      return { ok: true, applied: first };
    }
  }
  if (o.held?.session === e.session) return { ok: true, applied: false };
  const at = d.now().toISOString();
  await d.book.amend(o.client, o.id, (now) => taken(now, e.session) ? {}
    : now.state === "paid" || now.held ? twice(now, e, at)
    : { differs: [...(now.differs ?? []), { session: e.session,
      dueFils: now.grossFils - now.creditFils, paidFils: e.amount }] });
  await tellSecond(d, o, e.session);
  return { ok: true, applied: true };
}

/** Money for the service the order named before: kept, the page now open is
 * closed, and our team hears. */
async function holdOld(d: CallbackDeps, o: Order, e: PayEvent):
Promise<R<{ applied: boolean }, CallbackCode>> {
  const at = d.now().toISOString();
  const open = o.session && o.session !== e.session
    && (await d.pay.expire?.(o.session))?.ok ? o.session : undefined;
  const first = await d.book.settle({ id: e.id, client: e.client,
    order: o.id, kind: "paid", amountFils: e.amount, at }, (now) => {
    const held = holding(now, e, at, undefined);
    return open ? { ...held, closedPages: [...(held.closedPages ?? []),
      open] } : held;
  });
  if (first) await tellHeld(d, o);
  return { ok: true, applied: first };
}

/** Whether this page's payment is on the order already. */
const taken = (o: Order, session: string) =>
  (o.state === "paid" && o.session === session)
  || (o.differs ?? []).some((x) => x.session === session);

function nextOf(o: Order, e: PayEvent, at: string): Order {
  if (e.kind !== "paid") {
    return o.state === "paid" || o.held ? o : failed(o, at);
  }
  if (o.state !== "paid") return paid(atPageSum(o, e), at, e.invoice);
  // paid already, and this is another page: a second payment
  return o.session === e.session ? o : twice(o, e, at);
}

/** What follows a payment, safe to run again: the invoice, then the
 * hand-over of the work, marked once it has gone. */
export async function finishPaid(d: CallbackDeps, client: string,
  id: string): Promise<void> {
  const at = d.now().toISOString();
  const had = await d.book.order(client, id);
  if (had?.held) await release(d, had, at);
  const now = await d.book.order(client, id);
  if (now?.state !== "paid") return;
  // at 0 nothing was charged (a practice order, 5ca): no invoice
  if (!now.invoice && now.grossFils > 0) {
    const inv = await ensureInvoice({ book: d.book,
      supplier: d.supplier, order: now, at });
    if (inv) await d.book.amend(client, id, { invoice: inv.number });
  }
  if (!d.onPaid || now.startedAt) return;
  await d.onPaid(now);
  await d.book.amend(client, id, { startedAt: at });
}

const paid = (o: Order, at: string, invoice?: PayEvent["invoice"]):
  Order => ({ ...o, state: "paid", paidAt: at,
  ...(invoice ? { providerInvoice: invoice } : {}),
  notices: [...o.notices, { kind: "paid", at,
    text: "Payment received. Your work has opened." }] });

const failed = (o: Order, at: string): Order =>
  ({ ...o, state: "payment-failed", notices: [...o.notices,
    { kind: "payment-failed", at,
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
