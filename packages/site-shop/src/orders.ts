// Orders: a small store and the steps from awaiting payment to paid and
// delivered. The store holds what the shop needs to fulfil an order and
// nothing of a card: the payment door's own reference is the only
// payment field kept.
import { openPayment, type PayDoor } from "./payment";
import type { Catalog } from "./catalog";
import {
  fail, ok, type Merchant, type Order, type Result,
} from "./types";

export type OrderStore = {
  get(id: string): Order | undefined;
  put(order: Order): void;
  all(): Order[];
};

export function memoryStore(): OrderStore {
  const m = new Map<string, Order>();
  return {
    get: (id) => m.get(id),
    put: (o) => { m.set(o.id, structuredClone(o)); },
    all: () => [...m.values()].map((o) => structuredClone(o)),
  };
}

function need(store: OrderStore, id: string): Result<Order> {
  const o = store.get(id);
  return o ? ok(o) : fail("no-order", `order ${id} does not exist`);
}

/** Opens the hosted page and keeps the door's reference on the order. */
export async function startPayment(
  store: OrderStore, door: PayDoor, merchant: Merchant, id: string,
  returnUrl: string,
): Promise<Result<{ url: string }>> {
  const o = need(store, id);
  if (!o.ok) return o;
  if (o.value.merchantRef !== merchant.accountRef) {
    return fail("not-client-account", "order and merchant do not match");
  }
  const s = await openPayment(door, merchant, o.value, returnUrl);
  if (!s.ok) return s;
  store.put({ ...o.value, payRef: s.value.ref });
  return ok({ url: s.value.url });
}

/** Asks the door whether it was paid; only the door's word counts. */
export async function confirmPayment(
  store: OrderStore, door: PayDoor, id: string, now: string,
): Promise<Result<Order>> {
  const o = need(store, id);
  if (!o.ok) return o;
  const order = o.value;
  if (!order.payRef) return fail("not-started", "no payment was opened");
  if (order.state !== "awaiting-payment") return ok(order);
  const status = await door.status(order.payRef);
  if (status === "unpaid") return ok(order);
  const next: Order = status === "paid"
    ? { ...order, state: "paid", paidAt: now }
    : { ...order, state: "cancelled" };
  store.put(next);
  return ok(next);
}

/** Puts the stock back when an order is cancelled before payment. */
export function releaseStock(catalog: Catalog, order: Order): void {
  if (order.state !== "cancelled") return;
  for (const l of order.lines) {
    const p = catalog.products.get(l.productId);
    if (p) catalog.products.set(p.id, { ...p, stock: p.stock + l.qty });
  }
}

/** The client marks the goods delivered; refunds count from here. */
export function markDelivered(
  store: OrderStore, id: string, now: string,
): Result<Order> {
  const o = need(store, id);
  if (!o.ok) return o;
  if (o.value.state !== "paid") {
    return fail("not-paid", `order is ${o.value.state}`);
  }
  const next: Order = { ...o.value, state: "fulfilled", deliveredAt: now };
  store.put(next);
  return ok(next);
}
