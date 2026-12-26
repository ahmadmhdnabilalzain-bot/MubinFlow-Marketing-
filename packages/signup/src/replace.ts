// A client who changes the dates of an order gets a new one; the old one
// must not stay payable, or they could pay twice. It is claimed for the
// new order first (so two changes at once cannot both have it), its page
// is closed with the provider and its study credit given back.
import type { Book, Order } from "./book";
import { pagesOf } from "./held";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";

export type ReplaceCode = "payment-page-open" | "order-replaced";

/** The order whose dates are being changed, if it may still be. */
export const changedOrder = (orders: readonly Order[],
  changes: string | undefined, id: string): Order | undefined =>
  orders.find((o) => o.id === changes && o.id !== id
    && o.state !== "paid" && o.tier !== "study" && o.tier !== "change");

/** Gives the order back when the change did not go through. */
export const unclaim = (book: Book, o: Order, id: string) =>
  book.amend(o.client, o.id, (now) => now.replacedBy === id
    ? { replacedBy: undefined } : {});

export async function replaceOrder(d: { book: Book; pay: PayPort },
  old: Order, id: string): Promise<R<object, ReplaceCode>> {
  let held: Order | undefined;
  await d.book.amend(old.client, old.id, (now) => {
    held = now.state === "paid"
      || (now.replacedBy !== undefined && now.replacedBy !== id)
      ? undefined : now;
    return held ? { replacedBy: id } : {};
  });
  if (!held) {
    return refuse("order-replaced", "That order has already changed.");
  }
  for (const session of pagesOf(held as Order)) {
    if (!(await d.pay.expire?.(session))?.ok) {
      await unclaim(d.book, old, id);
      return refuse("payment-page-open", "Your payment page could not be "
        + "closed. Finish paying there, or try again.");
    }
    await d.book.amend(old.client, old.id, (now) => ({
      closedPages: [...(now.closedPages ?? []), session],
      openPages: (now.openPages ?? []).filter((x) => x !== session),
      ...(now.session === session ? { session: undefined } : {}) }));
  }
  return { ok: true };
}

/** Gives back the study credit the old order held. */
export async function releaseCredit(book: Book, old: Order,
  study: Order | null): Promise<void> {
  if (!study || study.creditedTo !== old.id) return;
  await book.claimCredit(old.client, study.id, old.id, true);
  await book.amend(old.client, old.id, () => ({ creditFils: 0,
    creditFrom: undefined }));
}
