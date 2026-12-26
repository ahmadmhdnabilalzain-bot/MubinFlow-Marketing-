// A payment page takes money only for what the order says now, and
// money that arrives for anything else is kept on the order, starts no
// work, and is released by itself when nothing is owed any more.
import type { Order } from "./book";
import type { PayEvent } from "./pay";

/** What a page is made for; its sum is compared beside it. */
export const pageKey = (o: Order) =>
  [o.service ?? (o.orderedServices ?? []).join("+"), o.tier,
    o.package ?? 0].join("|");

/** The order has another service, tier or package than the page. */
export const pageDiffers = (o: Order, session: string) => {
  const made = o.pages?.[session];
  return made !== undefined && made !== pageKey(o);
};

/** The page that may open the order: its newest, still open, and on
 * record as made for what the order says now. */
export const isCurrent = (o: Order, session: string) =>
  o.session === session && !o.closedPages?.includes(session)
  && o.pages?.[session] === pageKey(o);

/** Money taken for an order, paid or held: what it bought (service,
 * tier, package, sum) never changes again. A package not yet named may
 * be named once. */
export function changesBought(was: Order, to: Order): boolean {
  if (was.state !== "paid" && !was.held) return false;
  const bought = (o: Order) => JSON.stringify([pageKey({ ...o,
    package: was.package === undefined ? undefined : o.package }),
  o.grossFils, o.creditFils]);
  return bought(was) !== bought(to);
}

/** Every page of an order that can still take money. */
export const openPages = (o: Order): string[] => [...new Set([
  ...Object.keys(o.pages ?? {}), ...o.session ? [o.session] : []])]
  .filter((s) => !o.closedPages?.includes(s)
    && !((o.state === "paid" || o.held) && s === o.session));

/** A page saved with no record of what it was made for gets the order
 * it stood on: any later change is then seen. */
export const keyed = (o: Order): Order => !o.session
  || o.pages?.[o.session] ? o
  : { ...o, pages: { ...o.pages, [o.session]: pageKey(o) } };

export type Owed = { code: string; message: string; missing?: string[] };

const PAID = "We have your payment.";
export const NO_SERVICE = "no-service";

/** One plain sentence for the client: what stands between the payment
 * and the work. */
export function heldWhy(owed: Owed | undefined): string {
  if (!owed) {
    return `${PAID} Your order changed after the payment page opened, `
      + "so our team is checking it before work starts.";
  }
  if (owed.code === NO_SERVICE) {
    return `${PAID} Your order names no service yet, so no work has `
      + "started: our team will write to you.";
  }
  if (owed.missing?.length) {
    return `${PAID} Work starts by itself once we have: `
      + `${owed.missing.join("; ")}.`;
  }
  return `${PAID} Work starts by itself once what your order still `
    + "needs is in.";
}

const note = (why: string) => why.length <= 300 ? why
  : `${PAID} Work starts by itself once your order has what it still `
    + "needs: see your order.";

/** The order with this payment kept on it and no work open. */
export function holding(o: Order, e: PayEvent, at: string,
  owed: Owed | undefined): Order {
  const why = heldWhy(owed);
  return { ...o, session: e.session,
  ...(e.invoice ? { providerInvoice: e.invoice } : {}),
  held: { session: e.session,
    amountFils: e.amount, at, why,
    // only what the client can still bring starts the work by itself
    missing: owed !== undefined && owed.code !== NO_SERVICE },
  notices: [...o.notices, { kind: "held", at, text: note(why) }] };
}

const aed = (fils: number) => `AED ${(fils / 100).toFixed(2)}`;

type Money = Pick<Order, "held" | "pages" | "service" | "tier"
  | "orderedServices" | "grossFils" | "creditFils" | "differs">;

/** Payments taken on top of the one the order stands on. */
export const secondsOf = (o: Pick<Order, "differs">) =>
  (o.differs ?? []).filter((x) => x.dueFils === 0);

/** What the Account Manager's matter says of held money: the client's
 * sentence, then what was paid and what the order asks now. */
export function heldReasons(o: Money): string[] {
  if (!o.held) return secondsOf(o).map((x) => secondReason(o, x));
  const was = o.pages?.[o.held.session]?.split("|")[0];
  const now = o.service ?? (o.orderedServices ?? []).join("+");
  return [o.held.why, `${aed(o.held.amountFils)} was paid; the order now `
    + `stands at ${aed(o.grossFils - o.creditFils)} for ${o.tier} ${now}.`
    + (was && was !== now ? ` The page was made for ${was}.` : "")];
}

export const secondReason = (o: Money, x: { paidFils: number }) =>
  `A second payment: ${aed(o.held?.amountFils
    ?? o.grossFils - o.creditFils)} paid for the order, then `
  + `${aed(x.paidFils)} more.`;

export const SECOND = "We received a second payment for this order. Our "
  + "team will write to you about it.";

/** The order with one more payment on record, and the client told. */
export const twice = (o: Order, e: PayEvent, at: string): Order => ({ ...o,
  differs: [...(o.differs ?? []), { session: e.session, dueFils: 0,
    paidFils: e.amount }],
  notices: [...o.notices, { kind: "held", at, text: SECOND }] });
