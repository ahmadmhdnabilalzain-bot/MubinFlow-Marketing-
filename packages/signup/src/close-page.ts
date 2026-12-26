// An open payment page is for the order as it stood when it was made.
// A change the client makes closes it first; a page the provider will
// not close means the change is not taken.
import type { Order } from "./book";
import type { FlowDeps } from "./flow";
import { openPages } from "./held";
import { refuse, type R } from "./result";

const KEPT = "Your payment page could not be closed, so your change was "
  + "not saved. Finish paying there, or try again.";

/** Closes these pages of an order with the provider; one it will not
 * close stays on the order and the change is refused. */
export async function shutPages(d: Pick<FlowDeps, "book" | "pay">,
  o: Order, sessions: string[]):
Promise<R<object, "payment-page-open">> {
  for (const session of sessions) {
    if (!(await d.pay.expire?.(session))?.ok) {
      return refuse("payment-page-open", KEPT);
    }
    await d.book.amend(o.client, o.id, (now) => ({
      ...now.session === session ? { session: undefined } : {},
      closedPages: [...(now.closedPages ?? []), session] }));
  }
  return { ok: true };
}

export async function closePages(d: FlowDeps, client: string,
  service?: string): Promise<R<object, "payment-page-open">> {
  for (const o of await d.book.orders(client)) {
    const mine = service === undefined || o.service === service
      || o.orderedServices?.includes(service as never);
    if (!mine || o.replacedBy) continue;
    const shut = await shutPages(d, o, openPages(o));
    if (!shut.ok) return shut;
  }
  return { ok: true };
}
