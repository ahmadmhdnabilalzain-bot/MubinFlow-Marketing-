// One order id sent twice, at once or again, takes the stock once and
// gives the first order back.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  addToCart, buyerFromForm, emptyCart, inStock, placeOrder, storedOrders,
  type OrderStore,
} from "../src";
import { NOW, buyerForm, fresh } from "./kit";

function order(store: OrderStore, qty = 1, now = NOW) {
  const f = fresh();
  const cart = addToCart(emptyCart(), f.catalog, "coffee-set", qty);
  const buyer = buyerFromForm(buyerForm());
  if (!cart.ok || !buyer.ok) throw new Error("set-up");
  return placeOrder({ id: "a", cart: cart.value, catalog: f.catalog, store,
    policy: f.policy, buyer: buyer.value, now });
}
const left = async (s: OrderStore) =>
  (await inStock(s, fresh().catalog)).products.get("coffee-set")?.stock;
const wait = () => new Promise((ok) => setTimeout(ok, 20));

/** The real store, slow to read and to write. */
function slow(real: OrderStore): OrderStore {
  return { ...real,
    get: async (id) => { await wait(); return real.get(id); },
    put: async (o) => { await wait(); await real.put(o); },
    create: async (o) => { await wait(); return real.create(o); } };
}
const shop = () => storedOrders(marketingMemoryStore(), "demo-bakery");

describe("review-same-id: one order sent twice", () => {
  it("at once over a slow store takes the stock once", async () => {
    const s = shop();
    const [a, b] = await Promise.all([order(slow(s)),
      order(slow(s), 1, "2026-12-20T09:00:01Z")]);
    expect(a.ok && b.ok).toBe(true);
    expect(a).toEqual(b);
    expect(await left(s)).toBe(2);
  });
  it("again later gives the first order back", async () => {
    const s = shop();
    const first = await order(s);
    expect(await order(s, 1, "2026-12-21T09:00:00Z")).toEqual(first);
    expect(await left(s)).toBe(2);
    expect(await order(s, 2)).toMatchObject({ code: "order-exists" });
  });
  it("can be made again when its write was lost", async () => {
    const s = shop();
    let down = true;
    const flaky: OrderStore = { ...s, create: async (o) => {
      if (down) throw new Error("lost");
      return s.create(o);
    } };
    await expect(order(flaky)).rejects.toThrow("lost");
    expect(await left(s)).toBe(3);
    down = false;
    expect((await order(flaky)).ok).toBe(true);
    expect(await left(s)).toBe(2);
  });
  it("keeps its stock when one of two writes is lost", async () => {
    for (const lost of [1, 2]) {
      const s = shop();
      let calls = 0;
      const half: OrderStore = { ...slow(s), create: async (o) => {
        const mine = ++calls;
        await wait();
        if (mine === lost) throw new Error("lost");
        await wait();
        return s.create(o);
      } };
      const got = await Promise.allSettled([order(half), order(half)]);
      expect(got.filter((g) => g.status === "fulfilled")).toHaveLength(1);
      expect(await left(s)).toBe(2);
    }
  });
});
