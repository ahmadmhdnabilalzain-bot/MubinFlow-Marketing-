// An unpaid order holds its stock for 30 minutes and no longer; money
// that arrives after that goes back.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import {
  buyerFromForm, confirmPayment, expireOrders, inStock, markDelivered,
  placeOrder, startPayment, storedOrders, type OrderStore,
} from "../src";
import { buyerForm, fresh, NOW } from "./kit";

const later = (min: number) =>
  new Date(Date.parse(NOW) + min * 60_000).toISOString();
const buyer = () => {
  const b = buyerFromForm(buyerForm());
  if (!b.ok) throw new Error(b.reason);
  return b.value;
};
const place = (w: ReturnType<typeof fresh>, store: OrderStore,
  id: string, payment?: "on-delivery") => placeOrder({ id, store,
  catalog: w.catalog, policy: w.policy, buyer: buyer(), now: NOW,
  cart: { lines: [{ productId: "coffee-set", qty: 3 }] },
  ...(payment ? { payment } : {}) });
const left = async (w: ReturnType<typeof fresh>, s: OrderStore) =>
  (await inStock(s, w.catalog)).products.get("coffee-set")!.stock;

const STORES: [string, () => OrderStore][] = [
  ["memory", () => fresh().store],
  ["stored", () => storedOrders(marketingMemoryStore(), "client-demo")],
];
for (const [name, make] of STORES) {
  describe(`an unpaid order, ${name} store`, () => {
    it("holds its stock for 30 minutes and then lets it go", async () => {
      const w = fresh(), s = make();
      await place(w, s, "o1");
      await expireOrders(s, w.door, later(29));
      expect(await left(w, s)).toBe(0);
      await expireOrders(s, w.door, later(30));
      expect(await left(w, s)).toBe(3);
      expect((await s.get("o1"))!.state).toBe("cancelled");
    });

    it("gives the money back when it comes late", async () => {
      const w = fresh(), s = make();
      await place(w, s, "o1");
      await startPayment(s, w.door, w.policy.merchant, "o1", "https://x.ae");
      const ref = (await s.get("o1"))!.payRef!;
      await expireOrders(s, w.door, later(31));
      w.door.settle(ref, "paid");
      const r = await confirmPayment(s, w.door, "o1", later(40));
      expect(r.ok && r.value.state).toBe("refunded");
      await confirmPayment(s, w.door, "o1", later(41));
      await expireOrders(s, w.door, later(42));
      expect(w.door.calls.filter((c) => c.call === "refund")).toHaveLength(1);
      expect(await left(w, s)).toBe(3);
    });

    it("finds a late payment with no buyer returning", async () => {
      const w = fresh(), s = make();
      await place(w, s, "o1");
      await startPayment(s, w.door, w.policy.merchant, "o1", "https://x.ae");
      await expireOrders(s, w.door, later(31));
      w.door.settle((await s.get("o1"))!.payRef!, "paid");
      await expireOrders(s, w.door, later(45));
      expect((await s.get("o1"))!.state).toBe("refunded");
    });

    it("is kept when it was paid before the time ran out", async () => {
      const w = fresh(), s = make();
      await place(w, s, "o1");
      await startPayment(s, w.door, w.policy.merchant, "o1", "https://x.ae");
      w.door.settle((await s.get("o1"))!.payRef!, "paid");
      await expireOrders(s, w.door, later(31));
      expect((await s.get("o1"))!.state).toBe("paid");
      expect(await left(w, s)).toBe(0);
    });

    it("to be paid on delivery is not released", async () => {
      const w = fresh(), s = make();
      await place(w, s, "o1", "on-delivery");
      await expireOrders(s, undefined, later(600));
      expect(await left(w, s)).toBe(0);
      const d = await markDelivered(s, "o1", later(700));
      expect(d.ok && d.value.state).toBe("fulfilled");
    });
  });
}
