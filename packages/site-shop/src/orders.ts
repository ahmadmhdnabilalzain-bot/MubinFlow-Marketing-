// Orders: a small store and the steps from awaiting payment to paid and
// delivered. The store holds what the shop needs to fulfil an order and
// nothing of a card: the payment door's own reference is the only
// payment field kept.
import { openPayment, type PayDoor } from "./payment";
import type { Catalog } from "./catalog";
import {
  delivered, emptyLedger, remaining, unreserved, type Ledger,
} from "./stock";
import {
  fail, ok, type Merchant, type Order, type Result,
} from "./types";

export type OrderStore = {
  get(id: string): Promise<Order | undefined>;
  /** Creates or replaces; rejects when the order was not saved. */
  put(order: Order): Promise<void>;
  /** Saves a new order; an id already saved is left as it is. Gives
   * the order as saved. */
  create(order: Order): Promise<Order>;
  all(): Promise<Order[]>;
  /** One conditional write of an order: `change` is asked again if
   * another writer came first; null writes nothing. Says what it
   * wrote, undefined when it wrote nothing. */
  update(id: string, change: (o: Order) => Order | null):
    Promise<Order | undefined>;
  /** One conditional write of the stock ledger: `change` is asked
   * again if another writer came first; null writes nothing. Gives
   * the ledger as it then stands. */
  ledger(change: (l: Ledger) => Ledger | null): Promise<Ledger>;
};

/** The client's catalogue with what is still there to sell. */
export async function inStock(store: OrderStore, catalog: Catalog):
Promise<Catalog> {
  return remaining(await store.ledger(() => null), catalog);
}

export function memoryStore(): OrderStore {
  const m = new Map<string, Order>();
  let held = emptyLedger();
  return {
    ledger: async (change) => {
      held = change(structuredClone(held)) ?? held;
      return structuredClone(held);
    },
    get: async (id) => structuredClone(m.get(id)),
    put: async (o) => { m.set(o.id, structuredClone(o)); },
    create: async (o) => {
      if (!m.has(o.id)) m.set(o.id, structuredClone(o));
      return structuredClone(m.get(o.id)!);
    },
    all: async () => [...m.values()].map((o) => structuredClone(o)),
    update: async (id, change) => {
      const had = m.get(id);
      const next = had ? change(structuredClone(had)) : null;
      if (next) m.set(id, structuredClone(next));
      return next ? structuredClone(next) : undefined;
    },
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
  if (o.value.payment === "on-delivery") {
    return fail("pay-on-delivery", "this order is paid on delivery");
  }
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

/** Asks the door whether it was paid; only the door's word counts.
 * Money for an order already cancelled goes back. */
export async function confirmPayment(
  store: OrderStore, door: PayDoor, id: string, now: string,
): Promise<Result<Order>> {
  const o = await need(store, id);
  if (!o.ok) return o;
  const order = o.value;
  if (!order.payRef) return fail("not-started", "no payment was opened");
  if (order.state !== "awaiting-payment" && order.state !== "cancelled") {
    return ok(order);
  }
  let status;
  try { status = await door.status(order.payRef); } catch {
    return fail("door-down", "the payment could not be checked");
  }
  if (status === "unpaid") return ok(order);
  if (status === "paid") {
    const paid = await store.update(id, (x) =>
      x.state === "awaiting-payment"
        ? { ...x, state: "paid", paidAt: now } : null);
    if (paid) return ok(paid);
    return refundLate(store, door, id, now);
  }
  await store.update(id, (x) => x.state === "awaiting-payment"
    ? { ...x, state: "cancelled" } : null);
  return need(store, id);
}

/** Only the writer that claims the cancelled order asks the door. A
 * door that will not refund leaves the order for the client owner. */
async function refundLate(
  store: OrderStore, door: PayDoor, id: string, now: string,
): Promise<Result<Order>> {
  const claimed = await store.update(id, (x) => x.state === "cancelled"
    ? { ...x, state: "refund-requested", paidAt: now } : null);
  if (!claimed) return need(store, id);
  let done = false;
  try {
    done = await door.refund(claimed.payRef!, claimed.totalFils);
  } catch { done = false; }
  if (!done) return ok(claimed);
  await store.update(id, (x) => x.state === "refund-requested"
    ? { ...x, state: "refunded" } : null);
  return need(store, id);
}

/** Puts the stock back when an order is cancelled before payment;
 * asked again, there is nothing more to put back. */
export async function releaseStock(store: OrderStore, id: string):
Promise<void> {
  const order = await store.get(id);
  if (order?.state !== "cancelled") return;
  await store.ledger((l) => unreserved(l, id));
  await store.update(id, (x) => x.state === "cancelled" && !x.stockReleased
    ? { ...x, stockReleased: true } : null);
}

/** The client marks the goods delivered; refunds count from here. */
export async function markDelivered(
  store: OrderStore, id: string, now: string,
): Promise<Result<Order>> {
  const o = await need(store, id);
  if (!o.ok) return o;
  const next = await store.update(id, (x) => {
    const cash = x.payment === "on-delivery";
    if (x.state !== "paid" && !(cash && x.state === "awaiting-payment")) {
      return null;
    }
    return { ...x, state: "fulfilled", deliveredAt: now,
      paidAt: x.paidAt ?? now };
  });
  if (!next) return fail("not-paid", `order is ${o.value.state}`);
  await store.ledger((l) => delivered(l, id));
  return ok(next);
}
