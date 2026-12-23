// Two servers on one store never sell the same last item.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  addToCart, buyerFromForm, emptyCart, inStock, markDelivered,
  placeOrder, releaseStock, storedOrders, type OrderStore,
} from "../src";
import { NOW, buyerForm, fresh } from "./kit";

const C = "demo-bakery";

function order(store: OrderStore, id: string, qty: number, f = fresh()) {
  const cart = addToCart(emptyCart(), f.catalog, "coffee-set", qty);
  const buyer = buyerFromForm(buyerForm());
  if (!cart.ok || !buyer.ok) throw new Error("set-up");
  return placeOrder({ id, cart: cart.value, catalog: f.catalog, store,
    policy: f.policy, buyer: buyer.value, now: NOW });
}
const left = async (s: OrderStore, f = fresh()) =>
  (await inStock(s, f.catalog)).products.get("coffee-set")?.stock;

describe("review-stock: one store, two servers", () => {
  it("sells the last items to one of them", async () => {
    const data = marketingMemoryStore();
    const [a, b] = await Promise.all([
      order(storedOrders(data, C), "a", 2),
      order(storedOrders(data, C), "b", 2)]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    expect(a.ok ? b : a).toMatchObject({ code: "no-stock" });
    expect(await left(storedOrders(data, C))).toBe(1);
  });
  it("remembers what is taken after a restart", async () => {
    const data = marketingMemoryStore();
    await order(storedOrders(data, C), "a", 3);
    expect(await order(storedOrders(data, C), "b", 1))
      .toMatchObject({ ok: false, code: "no-stock" });
  });
  it("leaves delivered goods out of the client's new count", async () => {
    const s = storedOrders(marketingMemoryStore(), C);
    await order(s, "a", 1);
    await order(s, "b", 1);
    const a = (await s.get("a"))!;
    await s.put({ ...a, state: "paid" });
    await markDelivered(s, "a", NOW);
    const f = fresh();
    const set = f.catalog.products.get("coffee-set")!;
    f.catalog.products.set(set.id, { ...set, stock: 8 });
    // the new count has the delivered one gone; the unpaid one waits
    expect(await left(s, f)).toBe(7);
  });
  it("takes nothing for an order that is cancelled", async () => {
    const s = storedOrders(marketingMemoryStore(), C);
    await order(s, "a", 3);
    await s.put({ ...(await s.get("a"))!, state: "cancelled" });
    await releaseStock(s, "a");
    expect(await left(s)).toBe(3);
  });
});
