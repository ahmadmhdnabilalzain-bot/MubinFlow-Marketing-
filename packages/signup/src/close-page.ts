// An open payment page is for the order as it stood when it was made.
// A change the client makes closes it first; a page the provider will
// not close means the change is not taken.
import type { FlowDeps } from "./flow";
import { refuse, type R } from "./result";

const KEPT = "Your payment page could not be closed, so your change was "
  + "not saved. Finish paying there, or try again.";

export async function closePages(d: FlowDeps, client: string,
  service?: string): Promise<R<object, "payment-page-open">> {
  for (const o of await d.book.orders(client)) {
    const mine = service === undefined || o.service === service
      || o.orderedServices?.includes(service as never);
    const session = o.session;
    if (!mine || !session || o.state !== "awaiting-payment" || o.held
      || o.replacedBy) continue;
    if (!(await d.pay.expire?.(session))?.ok) {
      return refuse("payment-page-open", KEPT);
    }
    await d.book.amend(client, o.id, (now) => ({ session: undefined,
      closedPages: [...(now.closedPages ?? []), session] }));
  }
  return { ok: true };
}
