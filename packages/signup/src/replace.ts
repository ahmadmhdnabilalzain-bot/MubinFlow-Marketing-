// A client who changes the period of an order gets a new order; the old
// one must not stay payable, or they could pay twice. Its page is closed
// with the provider, its study credit given back, and it names the order
// that took its place.
import type { Book, Order } from "./book";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";

/** Unpaid orders the new one takes the place of: the same service, not
 * yet paid, and not the study or an extra charge. */
export const replacedByNew = (orders: readonly Order[], next: {
  id: string; service?: string | undefined }): Order[] =>
  orders.filter((o) => o.id !== next.id && o.state !== "paid"
    && o.replacedBy === undefined && o.service === next.service
    && o.tier !== "study" && o.tier !== "change");

/** Closes every old page first: one that cannot be closed (paid
 * meanwhile, or no answer) stops the change, so nothing is paid twice. */
export async function closeOld(d: { book: Book; pay: PayPort },
  old: readonly Order[]): Promise<R<object, "payment-page-open">> {
  for (const o of old) {
    const session = o.session;
    if (session === undefined) continue;
    if (!(await d.pay.expire?.(session))?.ok) {
      return refuse("payment-page-open", "Your payment page could not be "
        + "closed. Finish paying there, or try again.");
    }
    await d.book.amend(o.client, o.id, (now) => ({ session: undefined,
      closedPages: [...(now.closedPages ?? []), session] }));
  }
  return { ok: true };
}

/** Gives back the study credit the old orders held. */
export async function releaseCredit(book: Book, old: readonly Order[],
  study: Order | null): Promise<void> {
  const held = old.find((o) => o.id === study?.creditedTo);
  if (!study || !held) return;
  await book.claimCredit(held.client, study.id, held.id, true);
  await book.amend(held.client, held.id, () => ({ creditFils: 0,
    creditFrom: undefined }));
}

/** Points each old order at the one that took its place. */
export async function pointTo(book: Book, old: readonly Order[],
  id: string): Promise<void> {
  for (const o of old) {
    await book.amend(o.client, o.id, () => ({ replacedBy: id }));
  }
}
