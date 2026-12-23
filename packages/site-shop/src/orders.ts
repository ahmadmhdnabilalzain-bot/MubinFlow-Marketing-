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
  get(id: string): Promise<Order | undefined>;
  /** Creates or replaces; rejects when the order was not saved. */
  put(order: Order): Promise<void>;
  all(): Promise<Order[]>;
};

export function memoryStore(): OrderStore {
  const m = new Map<string, Order>();
  return {
    get: async (id) => structuredClone(m.get(id)),
    put: async (o) => { m.set(o.id, structuredClone(o)); },
    all: async () => [...m.values()].map((o) => structuredClone(o)),
  };
}

async function need(store: OrderStore, id: string):
Promise<Result<Order>> {
  const o = await store.get(id);
  return o ? ok(o) : fail("no-order", `order ${id} does not exist`);
}

const opening = new WeakMap<OrderStore,
  Map<string, Promise<Result<{ url: string }>>>>();

/** Opens the hosted page and keeps the door's reference on the order.
 * One page per order: asked again, the open one is given back. */
export function startPayment(
  store: OrderStore, door: PayDoor, merchant: Merchant, id: string,
  returnUrl: string,
): Promise<Result<{ url: string }>> {
  const busy = opening.get(store) ?? new Map();
  opening.set(store, busy);
  const running = busy.get(id);
  if (running) return running;
  const run = openOnce(store, door, merchant, id, returnUrl)
    .finally(() => busy.delete(id));
  busy.set(id, run);
  return run;
}

async function openOnce(
  store: OrderStore, door: PayDoor, merchant: Merchant, id: string,
  returnUrl: string,
): Promise<Result<{ url: string }>> {
  const o = await need(store, id);
  if (!o.ok) return o;
  if (o.value.merchantRef !== merchant.accountRef) {
    return fail("not-client-account", "order and merchant do not match");
  }
  const { payRef, payUrl, state } = o.value;
  if (payRef && state === "awaiting-payment") {
    let status;
    try { status = await door.status(payRef); } catch {
      return fail("door-down", "the payment page could not be checked");
    }
    if (status === "paid") {
      return fail("already-paid", "this order has been paid");
    }
    if (status === "unpaid" && payUrl) return ok({ url: payUrl });
  }
  const s = await openPayment(door, merchant, o.value, returnUrl);
  if (!s.ok) return s;
  await store.put({ ...o.value, payRef: s.value.ref, payUrl: s.value.url });
  return ok({ url: s.value.url });
}

/** Asks the door whether it was paid; only the door's word counts. */
export async function confirmPayment(
  store: OrderStore, door: PayDoor, id: string, now: string,
): Promise<Result<Order>> {
  const o = await need(store, id);
  if (!o.ok) return o;
  const order = o.value;
  if (!order.payRef) return fail("not-started", "no payment was opened");
  if (order.state !== "awaiting-payment") return ok(order);
  let status;
  try { status = await door.status(order.payRef); } catch {
    return fail("door-down", "the payment could not be checked");
  }
  if (status === "unpaid") return ok(order);
  const next: Order = status === "paid"
    ? { ...order, state: "paid", paidAt: now }
    : { ...order, state: "cancelled" };
  await store.put(next);
  return ok(next);
}

const releasing = new WeakMap<OrderStore, Set<string>>();

/** Puts the stock back when an order is cancelled before payment,
 * once for each order: the order itself records that it was done. */
export async function releaseStock(
  store: OrderStore, catalog: Catalog, id: string,
): Promise<void> {
  const busy = releasing.get(store) ?? new Set<string>();
  releasing.set(store, busy);
  if (busy.has(id)) return;
  busy.add(id);
  try {
    const order = await store.get(id);
    if (order?.state !== "cancelled" || order.stockReleased) return;
    await store.put({ ...order, stockReleased: true });
    for (const l of order.lines) {
      const p = catalog.products.get(l.productId);
      if (p) {
        catalog.products.set(p.id, { ...p, stock: p.stock + l.qty });
      }
    }
  } finally { busy.delete(id); }
}

/** The client marks the goods delivered; refunds count from here. */
export async function markDelivered(
  store: OrderStore, id: string, now: string,
): Promise<Result<Order>> {
  const o = await need(store, id);
  if (!o.ok) return o;
  if (o.value.state !== "paid") {
    return fail("not-paid", `order is ${o.value.state}`);
  }
  const next: Order = { ...o.value, state: "fulfilled", deliveredAt: now };
  await store.put(next);
  return ok(next);
}
