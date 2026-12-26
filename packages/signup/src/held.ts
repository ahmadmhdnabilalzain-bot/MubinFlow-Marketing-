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

/** The order names another service than the page was made for. */
export const serviceDiffers = (o: Order, session: string) => {
  const made = o.pages?.[session]?.split("|")[0];
  return made !== undefined && made !== pageKey(o).split("|")[0];
};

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
const NO_SERVICE = "no-service";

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

/** An older page's sum is what the client saw and paid: the order takes
 * it, and the difference stays on record for our team. */
export function atPageSum(o: Order, e: PayEvent): Order {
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

/** The order with this payment kept on it and no work open. */
export function holding(o: Order, e: PayEvent, at: string,
  owed: Owed | undefined): Order {
  if (o.held) {
    return o.held.session === e.session ? o : { ...o, differs: [
      ...(o.differs ?? []), { session: e.session, dueFils: 0,
        paidFils: e.amount }] };
  }
  const why = heldWhy(owed);
  // held for the same order, it waits at the sum of the page paid
  const on = pageDiffers(o, e.session) ? o : atPageSum(o, e);
  return { ...on, session: e.session, held: { session: e.session,
    amountFils: e.amount, at, why,
    // only what the client can still bring starts the work by itself
    missing: owed !== undefined && owed.code !== NO_SERVICE },
  notices: [...on.notices, { kind: "held", at, text: note(why) }] };
}

const aed = (fils: number) => `AED ${(fils / 100).toFixed(2)}`;

/** What the Account Manager's matter says of held money: the client's
 * sentence, and both services and sums when the order moved on. */
export function heldReasons(o: Pick<Order, "held" | "pages" | "service"
  | "orderedServices" | "grossFils" | "creditFils">): string[] {
  const why = o.held?.why ?? "a payment is held";
  const was = o.held && o.pages?.[o.held.session]?.split("|")[0];
  const now = o.service ?? (o.orderedServices ?? []).join("+");
  return !o.held || !was || was === now ? [why] : [why,
    `${aed(o.held.amountFils)} was paid on the page for ${was}; the `
    + `order now names ${now} at ${aed(o.grossFils - o.creditFils)}.`];
}
