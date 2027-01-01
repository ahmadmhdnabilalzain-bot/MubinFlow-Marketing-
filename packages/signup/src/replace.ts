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
    && o.state !== "paid");

export const replaced = () => refuse("order-replaced", "You changed the "
  + "dates: pay the newer order instead.");

/** Gives the order back when the change did not go through. */
export const unclaim = (book: Book, o: Order, id: string) =>
  book.amend(o.client, o.id, (now) => now.replacedBy === id
    ? { replacedBy: undefined } : {});

/** Closes an order's open payment pages with the provider, so what it
 * asked for can no longer be paid on them. */
export async function closePayPage(d: { book: Book; pay: PayPort },
  client: string, id: string):
  Promise<R<object, "payment-page-open">> {
  const o = await d.book.order(client, id);
  return o ? shutPages(d, o, openPages(o)) : { ok: true };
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
  const shut = await shutPages(d, held as Order, openPages(held as Order));
  if (!shut.ok) {
    await unclaim(d.book, old, id);
    return refuse("payment-page-open", shut.message);
  }
  // money that came for it meanwhile opened it and dropped the claim
  const now = await d.book.order(old.client, old.id);
  if (now?.replacedBy !== id) {
    return refuse("order-replaced", "That order has already changed.");
  }
  return { ok: true };
}
