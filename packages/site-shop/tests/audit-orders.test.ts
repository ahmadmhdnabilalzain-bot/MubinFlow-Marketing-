import { describe, expect, it } from "vitest";
import {
  approveRefund, confirmPayment, inStock, loadCatalog, memoryStore,
  placeOrder,
  recordedDoor, releaseStock, requestRefund, startPayment, type Buyer,
  type CartLine, type Policy,
} from "../src";

const ACCOUNT = "acct-1";
const NOW = "2026-12-20T09:00:00Z";
const stated = { statedBy: "client" as const, statedAt: "2026-12-01" };
const policy: Policy = {
  merchant: { accountRef: ACCOUNT, ownedBy: "client", legalName: "Shop" },
  refund: { text: { en: "7 days", ar: "٧ أيام" }, windowDays: 7,
    excluded: [], statedBy: "client" },
  delivery: { dubai: { fils: 1500, ...stated } },
};
const buyer: Buyer = { name: "B", phone: "+971501234567",
  emirate: "dubai", address: "Villa 12" };
const catalog = () => loadCatalog([{ id: "a", name: { en: "A", ar: "أ" },
  priceFils: 1000, stock: 5, ...stated }]);
const order = (lines: CartLine[], c = catalog(), store = memoryStore()) =>
  placeOrder({ id: "o1", cart: { lines }, catalog: c, store, policy,
    buyer, now: NOW });

async function placed() {
  const store = memoryStore();
  const o = await order([{ productId: "a", qty: 1 }]);
  if (!o.ok) throw new Error(o.reason);
  await store.put(o.value);
  const door = recordedDoor(ACCOUNT);
  const pay = () => startPayment(store, door, policy.merchant, "o1",
    "https://s.example/t");
  return { store, door, pay };
}
const count = (d: ReturnType<typeof recordedDoor>, call: string) =>
  d.calls.filter((c) => c.call === call).length;

describe("a cart sent back by the browser", () => {
  it("buys whole, positive counts within stock only", async () => {
    for (const lines of [[{ productId: "a", qty: -3 }],
      [{ productId: "a", qty: 0.001 }], [{ productId: "a", qty: 0 }],
      [{ productId: "a", qty: 3 }, { productId: "a", qty: 3 }]]) {
      expect(await order(lines)).toMatchObject({ ok: false, code: "bad-qty" });
    }
  });
});

describe("money moves once", () => {
  it("opens one payment page for an order", async () => {
    const { door, pay } = await placed();
    const [a, b] = await Promise.all([pay(), pay()]);
    const c = await pay();
    expect(count(door, "begin")).toBe(1);
    expect(a).toEqual(b);
    expect(c).toEqual(a);
  });
  it("keeps the reference of a paid page", async () => {
    const { store, door, pay } = await placed();
    await pay();
    door.settle((await store.get("o1"))!.payRef!, "paid");
    expect(await pay()).toMatchObject({ code: "already-paid" });
    const done = await confirmPayment(store, door, "o1", NOW);
    expect(done).toMatchObject({ value: { state: "paid" } });
  });
  it("refunds once when approved twice at once", async () => {
    const { store, door, pay } = await placed();
    await pay();
    door.settle((await store.get("o1"))!.payRef!, "paid");
    await confirmPayment(store, door, "o1", NOW);
    await requestRefund(store, policy.refund, "o1", NOW);
    const approve = () => approveRefund(store, door, policy.merchant, "o1",
      "client-owner");
    await Promise.all([approve(), approve()]);
    expect(count(door, "refund")).toBe(1);
  });
  it("puts a cancelled order's stock back once", async () => {
    const c = catalog();
    const store = memoryStore();
    const o = await order([{ productId: "a", qty: 2 }], c, store);
    if (!o.ok) throw new Error(o.reason);
    const cancelled = { ...o.value, state: "cancelled" as const };
    await store.put(cancelled);
    await Promise.all([releaseStock(store, cancelled.id),
      releaseStock(store, cancelled.id)]);
    await releaseStock(store, cancelled.id);
    expect((await inStock(store, c)).products.get("a")?.stock).toBe(5);
  });
});
