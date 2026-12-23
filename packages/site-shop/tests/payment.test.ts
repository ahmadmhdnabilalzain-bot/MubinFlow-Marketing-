import { describe, expect, it } from "vitest";
import {
  addToCart, buyerFromForm, confirmPayment, emptyCart, inStock,
  markDelivered, placeOrder, recordedDoor, releaseStock, startPayment,
} from "../src";
import { ACCOUNT, NOW, buyerForm, fresh } from "./kit";

async function place(f = fresh(), id = "o1") {
  const c = addToCart(emptyCart(), f.catalog, "dates-ajwa", 2);
  const b = buyerFromForm(buyerForm());
  if (!c.ok || !b.ok) throw new Error("setup");
  const o = await placeOrder({ id, cart: c.value, catalog: f.catalog,
    store: f.store, policy: f.policy, buyer: b.value, now: NOW });
  if (!o.ok) throw new Error(o.reason);
  await f.store.put(o.value);
  return f;
}

describe("a payment goes to the client's own account", () => {
  it("tells the door the client's account as payee", async () => {
    const f = await place();
    const s = await startPayment(f.store, f.door, f.policy.merchant, "o1",
      "https://shop.example/thanks");
    expect(s.ok).toBe(true);
    const begin = f.door.calls.find((c) => c.call === "begin");
    expect(begin && begin.call === "begin" && begin.req).toMatchObject({
      payee: ACCOUNT, amountFils: 2 * 4500 + 1500, currency: "AED",
      descriptor: "Sample Dates Trading" });
  });
  it("refuses a door that pays into another account", async () => {
    const f = await place();
    const ours = recordedDoor("platform-account-999");
    const s = await startPayment(f.store, ours, f.policy.merchant, "o1",
      "https://shop.example/thanks");
    expect(!s.ok && s.code).toBe("not-client-account");
    expect(ours.calls).toEqual([]);
  });
  it("refuses when the client has no merchant account yet", async () => {
    const f = await place();
    const m = { ...f.policy.merchant, accountRef: "" };
    const s = await startPayment(f.store, f.door, m, "o1", "https://x.test");
    expect(!s.ok).toBe(true);
    expect(f.door.calls).toEqual([]);
  });
  it("refuses an order made for a different merchant", async () => {
    const f = await place();
    const m = { ...f.policy.merchant, accountRef: "other-client" };
    const door = recordedDoor("other-client");
    const s = await startPayment(f.store, door, m, "o1", "https://x.test");
    expect(!s.ok && s.code).toBe("not-client-account");
  });
});

describe("only the door's word makes an order paid", () => {
  it("stays awaiting payment until the buyer pays", async () => {
    const f = await place();
    await startPayment(f.store, f.door, f.policy.merchant, "o1", "https://x");
    const r = await confirmPayment(f.store, f.door, "o1", NOW);
    expect(r.ok && r.value.state).toBe("awaiting-payment");
  });
  it("becomes paid once, then delivered", async () => {
    const f = await place();
    await startPayment(f.store, f.door, f.policy.merchant, "o1", "https://x");
    f.door.settle((await f.store.get("o1"))!.payRef!, "paid");
    const r = await confirmPayment(f.store, f.door, "o1", NOW);
    expect(r.ok && r.value.state).toBe("paid");
    const d = await markDelivered(f.store, "o1", NOW);
    expect(d.ok && d.value.state).toBe("fulfilled");
  });
  it("cancels on a failed payment and returns the stock", async () => {
    const f = await place();
    await startPayment(f.store, f.door, f.policy.merchant, "o1", "https://x");
    f.door.settle((await f.store.get("o1"))!.payRef!, "failed");
    const r = await confirmPayment(f.store, f.door, "o1", NOW);
    expect(r.ok && r.value.state).toBe("cancelled");
    await releaseStock(f.store, "o1");
    expect((await inStock(f.store, f.catalog))
      .products.get("dates-ajwa")?.stock).toBe(10);
  });
  it("cannot be marked delivered before payment", async () => {
    const f = await place();
    const d = await markDelivered(f.store, "o1", NOW);
    expect(!d.ok && d.code).toBe("not-paid");
  });
  it("keeps no card data: only the door's ref is stored", async () => {
    const f = await place();
    await startPayment(f.store, f.door, f.policy.merchant, "o1", "https://x");
    const text = JSON.stringify((await f.store.all()));
    expect(text).toContain("rec_1");
    expect(text).not.toMatch(/\d{13,}/);
    expect(text).not.toMatch(/cvv|cvc|card|expiry/i);
  });
});
