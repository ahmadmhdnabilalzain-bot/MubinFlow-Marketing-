// LEDGER 5dp/5dq: a payment page lives only as long as what it was made
// for, and money that lands while something is owed starts no work.
import type { Book, Order } from "./book";
import type { ListMissing } from "./list-door";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";

/** What a page is for: the services, the tier and the package. */
export const pageKey = (o: Pick<Order, "service" | "orderedServices"
  | "tier" | "package">): string => [o.service
  ?? [...o.orderedServices ?? []].sort().join("+"), o.tier,
  o.package ?? ""].join("|");

export type HoldDeps = { book: Book; listMissing?: ListMissing | undefined;
  /** Tells the Account Manager, once, of a paid order that waits. */
  owed?: ((o: Order, why: string) => Promise<void>) | undefined;
  now: () => Date };

/** What a paid order's money bought. It never changes again. */
export const changesPaid = (had: Order, to: Order): boolean =>
  had.state === "paid" && [had, to].map((o) => JSON.stringify([pageKey(o),
    o.grossFils, o.creditFils])).reduce((a, b) => a === b ? "" : "x") !== "";

export const OPENED = "Payment received. Your work has opened.";
const CHANGED = "your order changed after the payment page was made";
const UNKNOWN = "we cannot yet tell what this order needs from you";

async function whyHeld(d: HoldDeps, o: Order): Promise<string | undefined> {
  if (o.pageFor !== undefined && o.pageFor !== pageKey(o)) return CHANGED;
  const services = o.service ? [o.service] : o.orderedServices;
  if (o.tier === "study" || !d.listMissing) return;
  // services not known: it stays shut, as before payment (stillOwed)
  if (!services?.length) return UNKNOWN;
  const missing = await d.listMissing(o.client, o, services);
  return missing.length ? missing.join("; ") : undefined;
}

const said = (why: string) => why === CHANGED || why === UNKNOWN
  ? `Payment received; no work has started because ${why}, and our team `
    + "will write to you."
  : `Payment received; your work starts once you give us: ${why}.`;

const notice = (o: Order, text: string): Order["notices"] =>
  o.notices.map((n) => n.kind === "paid" ? { ...n, text } : n);

/** Whether the paid order waits. The money stays on record either way;
 * a wait that ends opens the work on the next pass. */
export async function heldBack(d: HoldDeps, o: Order): Promise<boolean> {
  const why = await whyHeld(d, o);
  if (why === undefined) {
    if (o.held) await d.book.amend(o.client, o.id, (now) => ({
      held: undefined, notices: notice(now, OPENED) }));
    return false;
  }
  if (!o.held) {
    // told first: a telling that fails leaves no mark and is tried again
    await d.owed?.(o, why);
    await d.book.amend(o.client, o.id, (now) => ({
      held: d.now().toISOString(), notices: notice(now, said(why)) }));
  }
  return true;
}

const SHUT = "Your payment page could not be closed. Finish paying there, "
  + "or try again.";

/** Every page of an order that can still take money. */
export const pagesOf = (o: Order): string[] => [...o.openPages ?? [],
  ...(o.session ? [o.session] : [])];

/** Closes an order's open pages with the provider; refused when the
 * provider cannot, and then nothing may change. */
export async function closePage(d: { book: Book; pay: PayPort },
  o: Order): Promise<R<object, "payment-page-open">> {
  if (o.state === "paid") return { ok: true };
  for (const session of pagesOf(o)) {
    if (!(await d.pay.expire?.(session))?.ok) {
      return refuse("payment-page-open", SHUT);
    }
    await d.book.amend(o.client, o.id, (now) => ({
      closedPages: [...(now.closedPages ?? []), session],
      openPages: (now.openPages ?? []).filter((x) => x !== session),
      ...(now.session === session
        ? { session: undefined, pageFor: undefined } : {}) }));
  }
  return { ok: true };
}

/** A list reopened or an answer to be changed: every open page that
 * sells this service is closed first. */
export async function closePages(d: { book: Book; pay: PayPort },
  client: string, service: string):
  Promise<R<object, "payment-page-open">> {
  for (const o of await d.book.orders(client)) {
    const sold: string[] = o.service ? [o.service]
      : o.orderedServices ?? [];
    if (!sold.includes(service)) continue;
    const shut = await closePage(d, o);
    if (!shut.ok) return shut;
  }
  return { ok: true };
}
