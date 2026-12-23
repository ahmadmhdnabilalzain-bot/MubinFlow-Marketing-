import { describe, expect, it } from "vitest";
import {
  addToCart, approveRefund, buyerFromForm, confirmPayment, emptyCart,
  markDelivered, placeOrder, recordedDoor, requestRefund, startPayment,
  type RefundRule,
} from "../src";
import { NOW, buyerForm, fresh, policy } from "./kit";

async function delivered(product = "dates-ajwa", rule?: RefundRule) {
  const f = fresh();
  if (rule) f.policy.refund = rule;
  const c = addToCart(emptyCart(), f.catalog, product, 1);
  const b = buyerFromForm(buyerForm());
  if (!c.ok || !b.ok) throw new Error("setup");
  const o = await placeOrder({ id: "o1", cart: c.value, catalog: f.catalog,
    store: f.store, policy: f.policy, buyer: b.value, now: NOW });
  if (!o.ok) throw new Error(o.reason);
  await f.store.put(o.value);
  await startPayment(f.store, f.door, f.policy.merchant, "o1", "https://x");
  f.door.settle((await f.store.get("o1"))!.payRef!, "paid");
  await confirmPayment(f.store, f.door, "o1", NOW);
  await markDelivered(f.store, "o1", NOW);
  return f;
}
const later = (days: number) =>
  new Date(Date.parse(NOW) + days * 86_400_000).toISOString();

describe("the refund rule is the client's", () => {
  it("accepts a request inside the client's window", async () => {
    const f = await delivered();
    const r = await requestRefund(f.store, f.policy.refund, "o1", later(6));
    expect(r.ok && r.value.state).toBe("refund-requested");
  });
  it("refuses past the client's window", async () => {
    const f = await delivered();
    const r = await requestRefund(f.store, f.policy.refund, "o1", later(8));
    expect(!r.ok && r.code).toBe("client-window");
  });
  it("follows a longer window when the client sets one", async () => {
    const rule = { ...policy().refund, windowDays: 30 };
    const f = await delivered("dates-ajwa", rule);
    const r = await requestRefund(f.store, f.policy.refund, "o1", later(20));
    expect(r.ok).toBe(true);
  });
  it("refuses a product the client excluded", async () => {
    const f = await delivered("custom-box");
    const r = await requestRefund(f.store, f.policy.refund, "o1", later(1));
    expect(!r.ok && r.code).toBe("client-excluded");
  });
  it("refuses everything when the client gives no refunds", async () => {
    const rule = { ...policy().refund, windowDays: 0 };
    const f = await delivered("dates-ajwa", rule);
    const r = await requestRefund(f.store, rule, "o1", later(0));
    expect(!r.ok && r.code).toBe("client-no-refunds");
  });
});

describe("only the client owner moves money back", () => {
  it("refunds the whole total through the client's door", async () => {
    const f = await delivered();
    await requestRefund(f.store, f.policy.refund, "o1", later(1));
    const r = await approveRefund(f.store, f.door, f.policy.merchant, "o1",
      "client-owner");
    expect(r.ok && r.value.state).toBe("refunded");
    const call = f.door.calls.find((c) => c.call === "refund");
    expect(call).toMatchObject({ amountFils: 4500 + 1500 });
  });
  it("does nothing without a request, or on a foreign door", async () => {
    const f = await delivered();
    const none = await approveRefund(f.store, f.door, f.policy.merchant,
      "o1", "client-owner");
    expect(!none.ok && none.code).toBe("not-requested");
    await requestRefund(f.store, f.policy.refund, "o1", later(1));
    const foreign = recordedDoor("platform-account-999");
    const r = await approveRefund(f.store, foreign, f.policy.merchant,
      "o1", "client-owner");
    expect(!r.ok && r.code).toBe("not-client-account");
    expect(foreign.calls).toEqual([]);
  });
  it("refuses anyone but the client owner", async () => {
    const f = await delivered();
    await requestRefund(f.store, f.policy.refund, "o1", later(1));
    const r = await approveRefund(f.store, f.door, f.policy.merchant, "o1",
      "agent" as never);
    expect(!r.ok && r.code).toBe("not-client");
    expect((await f.store.get("o1"))?.state).toBe("refund-requested");
  });
});
