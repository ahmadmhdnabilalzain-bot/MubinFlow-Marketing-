// A client's shop in the live host. Money is taken online only through
// the client's own payment account: with none connected the order is
// paid on delivery, and ours is never used.
import {
  buyerFromForm, checkDoor, confirmPayment, expireOrders, fail, inStock,
  markDelivered, money, placeOrder, releaseStock, startPayment,
  storedOrders, type Cart, type Order, type PayDoor,
} from "@payroll/marketing-site-shop";
import type { ProdHost } from "./build";
import { originOf } from "./commerce-booking";
import { toClient, toVisitor } from "./commerce-outbox";
import {
  catalogOf, commerceClients, policyOf, readSettings, type Saved,
} from "./commerce-settings";

/** The client's own payment door, when one is connected. No host gives
 * one yet, so every shop is paid on delivery. */
export type CommerceDeps = {
  doorFor?: (client: string, account: string) => PayDoor | undefined;
};

export function doorOf(deps: CommerceDeps, client: string, s?: Saved):
PayDoor | undefined {
  if (!s?.shop?.account) return undefined;
  const door = deps.doorFor?.(client, s.shop.account);
  return door && checkDoor(door, policyOf(s).merchant).ok ? door
    : undefined;
}

export const ordersOf = (h: ProdHost, client: string) =>
  storedOrders(h.ports.store, client);

/** Lets go what was not paid in time, then says what is left. */
export async function shopStock(h: ProdHost, deps: CommerceDeps,
  client: string, s: Saved) {
  const store = ordersOf(h, client);
  await expireOrders(store, doorOf(deps, client, s), h.time.iso());
  return inStock(store, catalogOf(s));
}

export async function tellOrder(h: ProdHost, client: string, o: Order) {
  const total = money(o.totalFils, "en");
  const how = o.payment ? "to be paid on delivery" : "to be paid online";
  const goods = o.lines.map((l) => `${l.qty} x ${l.productId}`).join("\n");
  await toVisitor(h, { id: `order-${client}-${o.id}`, client,
    to: o.buyer.email ?? "", subject: `Your order ${o.id}`,
    en: `Order ${o.id}\n${goods}\nTotal ${total}, ${how}.` });
  await toClient(h, { id: `order-${client}-${o.id}-client`, client,
    subject: `New order ${o.id}: ${total}`,
    en: `${goods}\nTotal ${total}, ${how}.\n${o.buyer.name}, `
      + `${o.buyer.phone}\n${o.buyer.address}, ${o.buyer.emirate}` });
}

/** Places the order; with the client's door, opens its payment page. */
export async function orderNow(h: ProdHost, deps: CommerceDeps,
  client: string, s: Saved, id: string, cart: Cart,
  form: Record<string, string>) {
  const buyer = buyerFromForm(form);
  if (!buyer.ok) return buyer;
  const door = doorOf(deps, client, s);
  const store = ordersOf(h, client);
  await expireOrders(store, door, h.time.iso());
  const placed = await placeOrder({ id, cart, catalog: catalogOf(s),
    policy: policyOf(s), buyer: buyer.value, now: h.time.iso(), store,
    ...(door ? {} : { payment: "on-delivery" as const }) });
  if (!placed.ok) return placed;
  await tellOrder(h, client, placed.value);
  if (!door || placed.value.payment) return placed;
  const back = `${originOf(h)}/site/${client}/shop/order/${id}`;
  const page = await startPayment(store, door, policyOf(s).merchant, id, back);
  return page.ok ? { ...placed, pay: page.value.url } : placed;
}

/** The order as it stands, asking the door about money. */
export async function orderState(h: ProdHost, deps: CommerceDeps,
  client: string, s: Saved, id: string) {
  const store = ordersOf(h, client), door = doorOf(deps, client, s);
  await expireOrders(store, door, h.time.iso());
  const o = await store.get(id);
  if (!o) return fail<Order>("no-order", "no such order");
  if (!door || !o.payRef) return { ok: true as const, value: o };
  return confirmPayment(store, door, id, h.time.iso());
}

/** The client's own acts on an order. */
export async function clientOrderAct(h: ProdHost, client: string,
  id: string, act: "delivered" | "cancel") {
  const store = ordersOf(h, client);
  if (act === "delivered") return markDelivered(store, id, h.time.iso());
  // only an order no money was taken for can be cancelled here
  const gone = await store.update(id, (o) => o.payment === "on-delivery"
    && o.state === "awaiting-payment" ? { ...o, state: "cancelled" } : null);
  if (!gone) return fail<Order>("not-cancellable", "this order stays");
  await releaseStock(store, id);
  return { ok: true as const, value: gone };
}

/** One pass of the runner over every client's shop. */
export async function commerceSweep(h: ProdHost, deps: CommerceDeps = {}) {
  for (const client of await commerceClients(h)) {
    const s = await readSettings(h, client);
    if (s?.shop) {
      await expireOrders(ordersOf(h, client), doorOf(deps, client, s),
        h.time.iso());
    }
  }
}
