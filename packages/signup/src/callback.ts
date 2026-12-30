// The provider's call-back: verified first, acted on once. A paid
// event opens the order and issues its invoice; a failed one holds
// spending work and tells the client, and the third card failure of
// one order is told to the Account Manager. The same event twice does
// nothing the second time; a forged one does nothing at all.
import { marketingClientLine } from "@payroll/contract";
import type { Book, Order } from "./book";
import { holding, isCurrent, NO_SERVICE, openPages, pageDiffers,
  secondsOf, twice, type Owed } from "./held";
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
<<<<<<< HEAD
  /** What the client still owes an order: asked as money arrives, and
   * again before held money starts the work. */
  owed?: (order: Order) => Promise<Owed | undefined>;
  /** Money was taken and is held: the team hears, once. */
  onHeld?: (order: Order) => Promise<void>;
||||||| merged common ancestors
=======
  /** Called at the third card failure of one order and at each after
   * it, so it must tell only once. */
  onThirdFailure?: (client: string, order: Order) => Promise<void>;
>>>>>>> origin/claude/w-fourth-join
};

/** What the client reads when their card fails: held in English. */
const cardFailed = () =>
  marketingClientLine("payment.card-failed").en;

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
<<<<<<< HEAD
  const o = await orderOf(d.book, e);
  if (!o) return refuse("unknown-session", "No order for this event.");
  const mine = isCurrent(o, e.session);
  if (e.currency !== "AED"
    || (mine && e.amount !== o.grossFils - o.creditFils)) {
||||||| merged common ancestors
  const found = await orderOf(d.book, e);
  if (!found) return refuse("unknown-session", "No order for this event.");
  const { order: o, current } = found;
  if (found.closed) return onClosedPage(d, o, e);
  const due = o.grossFils - o.creditFils;
  if (e.currency !== "AED" || (current && e.amount !== due)) {
=======
  const found = await orderOf(d.book, e);
  if (!found) return refuse("unknown-session", "No order for this event.");
  const { order: o, current } = found;
  if (found.closed) return onClosedPage(d, o, e);
  const due = o.grossFils;
  if (e.currency !== "AED" || (current && e.amount !== due)) {
>>>>>>> origin/claude/w-fourth-join
    return refuse("amount-mismatch", "The sum is not the one asked.");
  }
  const at = d.now().toISOString();
  const payment = { id: e.id, client: e.client, order: o.id, kind: e.kind,
    amountFils: e.amount, at };
  if (e.kind !== "paid") {
    // a page we closed: its expiry is expected
    if (o.closedPages?.includes(e.session)) {
      return { ok: true, applied: false };
    }
    const first = await d.book.settle(payment, (now) =>
      now.state === "paid" || now.held ? now : failed(now, at));
    return { ok: true, applied: first };
  }
  // one page is one payment, however many events tell of it
<<<<<<< HEAD
  if (taken(o, e.session)) {
    await finishPaid(d, o.client, o.id);
    return { ok: true, applied: false };
  }
  const settled = o.state === "paid" || !!o.held;
  const owed = settled ? undefined : await d.owed?.(o);
  const shut = mine || settled ? [] : await shutOthers(d, o, e.session);
  const first = await d.book.settle(payment, (now) =>
    after(now, e, at, owed, shut));
  await follow(d, o, e.session, first);
||||||| merged common ancestors
  const again = e.kind === "paid" && taken(o, e.session);
  const first = again ? false : await d.book.settle({ id: e.id,
    client: e.client, order: o.id, kind: e.kind, amountFils: e.amount,
    at }, (now) => nextOf(now, e, at));
  if (e.kind === "paid") await finishPaid(d, o.client, o.id);
=======
  const again = e.kind === "paid" && taken(o, e.session);
  const first = again ? false : await d.book.settle({ id: e.id,
    client: e.client, order: o.id, kind: e.kind, amountFils: e.amount,
    at }, (now) => nextOf(now, e, at));
  if (e.kind === "paid") await finishPaid(d, o.client, o.id);
  if (e.kind === "declined" || e.kind === "failed") {
    await thirdFailure(d, o.client, o.id);
  }
>>>>>>> origin/claude/w-fourth-join
  return { ok: true, applied: first };
}

<<<<<<< HEAD
/** The one rule: only the current page opens the order. Money from any
 * other page is held; on top of money already here it is a second. */
function after(now: Order, e: PayEvent, at: string,
  owed: Owed | undefined, shut: string[]): Order {
  if (taken(now, e.session)) return now;
  if (now.state === "paid" || now.held) return twice(now, e, at);
  const mine = isCurrent(now, e.session);
  if (mine && !owed) return paid(now, at, e.invoice);
  // from another page only "no service named" is worth saying: nothing
  // the client brings makes that page current again
  const held = holding(now, e, at,
    mine || owed?.code === NO_SERVICE ? owed : undefined);
  return shut.length ? { ...held,
    closedPages: [...(held.closedPages ?? []), ...shut] } : held;
||||||| merged common ancestors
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
=======
/** Asked again by a redelivery, so a telling that failed is made. */
async function thirdFailure(d: CallbackDeps, client: string,
  id: string): Promise<void> {
  const o = await d.book.order(client, id);
  if (!o || o.state === "paid") return;
  const card = cardFailed();
  if (o.notices.filter((n) => n.text === card).length >= 3) {
    await d.onThirdFailure?.(client, o);
  }
}

/** The order of an event: by its page, else (a page made before the
 * order was priced again) by the signed order id, for money only. A
 * declined card names no page of ours, only the order. */
async function orderOf(book: Book, e: PayEvent):
Promise<{ order: Order; current: boolean; closed?: boolean } | null> {
  const all = await book.orders(e.client);
  const onPage = all.find((x) => x.session === e.session);
  if (onPage) return { order: onPage, current: true };
  const named = all.find((x) => x.id === e.period);
  if (named?.closedPages?.includes(e.session)) {
    return { order: named, current: false, closed: true };
  }
  return named && (e.kind === "paid"
    || (e.kind === "declined" && !named.replacedBy))
    ? { order: named, current: false } : null;
>>>>>>> origin/claude/w-fourth-join
}

/** Money is held: no other page of the order stays open to take more. */
async function shutOthers(d: CallbackDeps, o: Order, session: string) {
  const shut: string[] = [];
  for (const s of openPages(o).filter((x) => x !== session)) {
    if ((await d.pay.expire?.(s))?.ok) shut.push(s);
  }
  return shut;
}

/** The invoice and the start, or word to our team. */
async function follow(d: CallbackDeps, o: Order, session: string,
  first: boolean) {
  const now = (await d.book.order(o.client, o.id)) ?? o;
  const held = now.held?.session === session;
  if (!held) await finishPaid(d, o.client, o.id);
  if (first && (held || secondsOf(now).some((x) => x.session === session))) {
    await d.onHeld?.(now);
  }
<<<<<<< HEAD
}

/** Money held for missing answers opens the order once they are in. */
async function release(d: CallbackDeps, o: Order, at: string) {
  const h = o.held;
  if (!h?.missing || h.amountFils !== o.grossFils - o.creditFils
    || pageDiffers(o, h.session) || await d.owed?.(o)) return;
  await d.book.amend(o.client, o.id, (now) => now.held ? paid(
    { ...now, held: undefined }, at) : {});
}

/** The order of an event: by its page, else by the signed order id, for
 * money and for a page we closed. */
async function orderOf(book: Book, e: PayEvent): Promise<Order | null> {
  const all = await book.orders(e.client);
  const named = all.find((x) => x.id === e.period);
  return all.find((x) => x.session === e.session)
    ?? (named && (e.kind === "paid"
      || named.closedPages?.includes(e.session)) ? named : null);
||||||| merged common ancestors
  await d.book.amend(o.client, o.id, (now) => taken(now, e.session) ? {}
    : { differs: [...(now.differs ?? []), { session: e.session,
      dueFils: now.grossFils - now.creditFils, paidFils: e.amount }] });
  return { ok: true, applied: true };
=======
  await d.book.amend(o.client, o.id, (now) => taken(now, e.session) ? {}
    : { differs: [...(now.differs ?? []), { session: e.session,
      dueFils: now.grossFils, paidFils: e.amount }] });
  return { ok: true, applied: true };
>>>>>>> origin/claude/w-fourth-join
}

/** Whether this page's payment is on the order already. */
const taken = (o: Order, session: string) =>
  (o.state === "paid" && o.session === session)
  || o.held?.session === session
  || (o.differs ?? []).some((x) => x.session === session);

<<<<<<< HEAD
||||||| merged common ancestors
function nextOf(o: Order, e: PayEvent, at: string): Order {
  if (e.kind !== "paid") return o.state === "paid" ? o : failed(o, at);
  if (o.state !== "paid") return paid(atPageSum(o, e), at, e.invoice);
  // paid already, and this is another page: a second payment
  return o.session === e.session ? o : { ...o, differs: [
    ...(o.differs ?? []), { session: e.session, dueFils: 0,
      paidFils: e.amount }] };
}

/** An older page's sum is what the client saw and paid: the order takes
 * it, and the difference stays on record for our team. */
function atPageSum(o: Order, e: PayEvent): Order {
  const due = o.grossFils - o.creditFils;
  const on = { ...o, session: e.session };
  if (e.amount === due) return on;
  const fils = e.amount + o.creditFils;
  return { ...on, netFils: fils, grossFils: fils,
    lines: [{ kind: "service", quantity: 1, unitFils: fils, netFils: fils,
      description: `Your ${o.service ?? o.tier}, at the price paid` }],
    differs: [...(o.differs ?? []), { session: e.session, dueFils: due,
      paidFils: e.amount }] };
}

=======
function nextOf(o: Order, e: PayEvent, at: string): Order {
  if (e.kind !== "paid") {
    return o.state === "paid" ? o : failed(o, e.kind, at);
  }
  if (o.state !== "paid") return paid(atPageSum(o, e), at, e.invoice);
  // paid already, and this is another page: a second payment
  return o.session === e.session ? o : { ...o, differs: [
    ...(o.differs ?? []), { session: e.session, dueFils: 0,
      paidFils: e.amount }] };
}

/** An older page's sum is what the client saw and paid: the order takes
 * it, and the difference stays on record for our team. */
function atPageSum(o: Order, e: PayEvent): Order {
  const due = o.grossFils;
  const on = { ...o, session: e.session };
  if (e.amount === due) return on;
  const fils = e.amount;
  return { ...on, netFils: fils, grossFils: fils,
    lines: [{ kind: "service", quantity: 1, unitFils: fils, netFils: fils,
      description: `Your ${o.service ?? o.tier}, at the price paid` }],
    differs: [...(o.differs ?? []), { session: e.session, dueFils: due,
      paidFils: e.amount }] };
}

>>>>>>> origin/claude/w-fourth-join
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
  // money has landed: no line saying none did stays on the page
  notices: [...o.notices.filter((n) => n.kind === "paid"), { kind: "paid", at,
    text: "Payment received. Your work has opened." }] });

/** A declined card leaves its page open (`card-declined`); a page
 * that failed or ran out is over (`payment-failed`). */
const failed = (o: Order, kind: PayEvent["kind"], at: string): Order =>
  ({ ...o, state: "payment-failed", notices: [...o.notices,
    { kind: kind === "declined" ? "card-declined" : "payment-failed", at,
      text: kind === "expired" ? "Your payment did not go through. Work "
        + "that spends is on hold until it does." : cardFailed() }] });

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
