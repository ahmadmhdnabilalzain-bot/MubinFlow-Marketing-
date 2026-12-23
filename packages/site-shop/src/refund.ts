// Refunds follow the client's rule, not ours. The shop only reads the
// window and exclusions the client set, says yes or no to the buyer's
// request on that basis, and moves money back only when the client
// owner approves. With no rule set, checkout never opened (checkout.ts).
import type { OrderStore } from "./orders";
import type { PayDoor } from "./payment";
import { checkDoor } from "./payment";
import {
  fail, ok, type Merchant, type Order, type RefundRule, type Result,
} from "./types";

const DAY = 86_400_000;

/** Whether the client's rule lets this order be refunded at `now`. */
export function refundAllowed(
  order: Order, rule: RefundRule, now: string,
): Result<true> {
  if (order.state !== "paid" && order.state !== "fulfilled") {
    return fail("not-refundable", `order is ${order.state}`);
  }
  if (rule.windowDays === 0) {
    return fail("client-no-refunds", "the client does not give refunds");
  }
  const hit = order.lines.find((l) => rule.excluded.includes(l.productId));
  if (hit) {
    return fail("client-excluded",
      `${hit.productId} is excluded by the client's rule`);
  }
  const from = Date.parse(order.deliveredAt ?? order.paidAt ?? order.placedAt);
  if (Date.parse(now) - from > rule.windowDays * DAY) {
    return fail("client-window", "past the client's refund window");
  }
  return ok(true);
}

/** The buyer asks; the client's rule decides whether it is accepted. */
export async function requestRefund(
  store: OrderStore, rule: RefundRule, id: string, now: string,
): Promise<Result<Order>> {
  const o = await store.get(id);
  if (!o) return fail("no-order", `order ${id} does not exist`);
  const allowed = refundAllowed(o, rule, now);
  if (!allowed.ok) return allowed;
  const next: Order = { ...o, state: "refund-requested" };
  await store.put(next);
  return ok(next);
}

const paying = new WeakMap<OrderStore, Set<string>>();

/** Only the client owner approves; the door returns the whole total.
 * One refund of an order runs at a time. */
export async function approveRefund(
  store: OrderStore, door: PayDoor, merchant: Merchant, id: string,
  approvedBy: "client-owner",
): Promise<Result<Order>> {
  const o = await store.get(id);
  if (!o || o.state !== "refund-requested" || !o.payRef) {
    return fail("not-requested", "no refund was requested for this order");
  }
  const good = checkDoor(door, merchant);
  if (!good.ok) return good;
  if (approvedBy !== "client-owner") {
    return fail("not-client", "only the client owner approves a refund");
  }
  const busy = paying.get(store) ?? new Set<string>();
  paying.set(store, busy);
  if (busy.has(id)) {
    return fail("refund-running", "this refund is already being made");
  }
  busy.add(id);
  try {
    // read again: another refund may have finished while we looked
    if ((await store.get(id))?.state !== "refund-requested") {
      return fail("not-requested", "no refund is waiting for this order");
    }
    const done = await door.refund(o.payRef, o.totalFils);
    if (!done) return fail("door-refused", "the payment door did not refund");
    const next: Order = { ...o, state: "refunded" };
    await store.put(next);
    return ok(next);
  } finally { busy.delete(id); }
}
