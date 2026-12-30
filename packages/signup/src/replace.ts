// A client who changes the dates of an order gets a new one; the old one
// must not stay payable, or they could pay twice. It is claimed for the
// new order first (so two changes at once cannot both have it), its page
// is closed with the provider.
import type { Book, Order } from "./book";
import { shutPages } from "./close-page";
import { openPages } from "./held";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";

export type ReplaceCode = "payment-page-open" | "order-replaced";

/** The order whose dates are being changed, if it may still be. */
export const changedOrder = (orders: readonly Order[],
  changes: string | undefined, id: string): Order | undefined =>
  orders.find((o) => o.id === changes && o.id !== id
    && o.state !== "paid" && o.tier !== "change");

/** Gives the order back when the change did not go through. */
export const unclaim = (book: Book, o: Order, id: string) =>
  book.amend(o.client, o.id, (now) => now.replacedBy === id
    ? { replacedBy: undefined } : {});

/** Closes an order's open payment page with the provider, so what it
 * asked for can no longer be paid on it. */
export async function closePayPage(d: { book: Book; pay: PayPort },
  client: string, id: string):
  Promise<R<object, "payment-page-open">> {
  const session = (await d.book.order(client, id))?.session;
  if (session === undefined) return { ok: true };
  if (!(await d.pay.expire?.(session))?.ok) {
    return refuse("payment-page-open", "Your payment page could not be "
      + "closed. Finish paying there, or try again.");
  }
  await d.book.amend(client, id, (now) => ({ session: undefined,
    closedPages: [...(now.closedPages ?? []), session] }));
  return { ok: true };
}

export async function replaceOrder(d: { book: Book; pay: PayPort },
  old: Order, id: string): Promise<R<object, ReplaceCode>> {
  let held: Order | undefined;
  await d.book.amend(old.client, old.id, (now) => {
    held = now.state === "paid" || now.held !== undefined
      || (now.replacedBy !== undefined && now.replacedBy !== id)
      ? undefined : now;
    return held ? { replacedBy: id } : {};
  });
  if (!held) {
    return refuse("order-replaced", "That order has already changed.");
  }
<<<<<<< HEAD
  const shut = await shutPages(d, held as Order, openPages(held as Order));
  if (!shut.ok) {
    await unclaim(d.book, old, id);
    return refuse("payment-page-open", shut.message);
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
||||||| merged common ancestors
  const session = (held as Order).session;
  if (session === undefined) return { ok: true };
  if (!(await d.pay.expire?.(session))?.ok) {
    await unclaim(d.book, old, id);
    return refuse("payment-page-open", "Your payment page could not be "
      + "closed. Finish paying there, or try again.");
  }
  await d.book.amend(old.client, old.id, (now) => ({ session: undefined,
    closedPages: [...(now.closedPages ?? []), session] }));
  return { ok: true };
}

/** Gives back the study credit the old order held. */
export async function releaseCredit(book: Book, old: Order,
  study: Order | null): Promise<void> {
  if (!study || study.creditedTo !== old.id) return;
  await book.claimCredit(old.client, study.id, old.id, true);
  await book.amend(old.client, old.id, () => ({ creditFils: 0,
    creditFrom: undefined }));
=======
  const closed = await closePayPage(d, old.client, old.id);
  if (!closed.ok) await unclaim(d.book, old, id);
  return closed;
>>>>>>> origin/claude/w-fourth-join
}
