<<<<<<< HEAD:packages/signup/src/by-credit.ts
// An order the study credit covers whole has nothing to pay: it opens
// at once, the only path to paid besides the verified event (LEDGER
// 4qx); no person can reach it. The money was taken with the study
// fee, so the credit is its payment on record.
import { servicesOf } from "./list-door";
||||||| merged common ancestors:packages/signup/src/by-credit.ts
// An order the study credit covers whole has nothing to pay: it opens
// at once, the only path to paid besides the verified event (LEDGER
// 4qx); no person can reach it. The money was taken with the study
// fee, so the credit is its payment on record.
=======
// A practice order at 0 (5ca) has nothing to pay: it opens at once,
// the only path to paid besides the verified event (LEDGER 4qx); no
// person can reach it.
>>>>>>> origin/claude/w-fourth-join:packages/signup/src/settle-free.ts
import { finishPaid } from "./callback";
import type { Order } from "./book";
import type { FlowDeps } from "./flow";
import { refuse, type R } from "./result";

export const settleFree = (d: FlowDeps) =>
  async (client: string, id: string): Promise<R<object>> => {
    const o = await d.book.order(client, id);
    if (!o) return refuse("no-order", "No such order.");
    // asked here, where paid is written, and not only by the caller
    const free = o.grossFils === 0
      && (await d.practice?.(client)) === true;
    if (!free) return refuse("not-free", "This order has a price to pay.");
    const at = d.now().toISOString();
    const paid: Order = { ...o, state: "paid", paidAt: at };
    await d.book.settle({ id: `free-${id}`, client, order: id,
      kind: "paid", amountFils: 0, at }, paid);
    return { ok: true };
  };

/** LEDGER 5dp: what the client still owes an order, the one question of
 * every road to payment: a form or other hold, then the list of every
 * ordered service. An order whose services are not known stays shut. */
export async function stillOwed(d: FlowDeps, o: Order):
Promise<{ code: string; message: string; short?: number;
  missing?: string[] } | undefined> {
  const services = servicesOf(o) as typeof o.orderedServices;
  const wait = await d.readyToPay?.(o.client, o);
  if (typeof wait === "string") {
    return { code: "form-not-filled", message: wait };
  }
  if (wait?.code === "order-waits") {
    // said only where the client has another order that is not paid
    const others = (await d.book.orders(o.client))
      .some((x) => x.id !== o.id && x.state !== "paid");
    return others ? { code: wait.code, message: `${wait.message} `
      + "Your other orders are saved too." } : wait;
  }
  if (wait) return wait;
  if (!services?.length) {
    return { code: "no-service", message: "Your order waits: it names no "
      + "service yet. Our team will write." };
  }
  if (!d.listMissing) {
    return { code: "list-not-complete", message: "Your order waits: we "
      + "cannot yet tell what it needs from you. Our team will write." };
  }
  const missing = await d.listMissing(o.client, o, services);
  if (missing.length === 0) return undefined;
  return { code: "list-not-complete", short: missing.length, missing,
    message: "Your order is saved and "
    + "waits for you. Before you pay, come back with: "
    + `${missing.join("; ")}.` };
}

/** The hand-over of an order opened at 0. */
export async function startPaid(d: FlowDeps, client: string,
  id: string): Promise<void> {
  if (!d.onPaid) return;
  await finishPaid(d, client, id).catch((e) => {
    console.error("paid work not handed over yet", id, e);
  });
}
