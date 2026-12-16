import { describe, expect, it } from "vitest";
import { marketingMonthOrderId, MarketingOrderId } from "@payroll/contract";
import { signedUp, world } from "./kit";

// LEDGER 4lt: every sale has an order id; a monthly plan is one order
// per month; the payment page and the invoice carry it.
describe("an order id on every sale", () => {
  it("makes a monthly plan the order of its month", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    expect(order.id).toBe(marketingMonthOrderId(client, order.month));
    expect(MarketingOrderId.safeParse(order.id).success).toBe(true);
  });
  it("sends the order's id to the payment page", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    const r = await w.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    expect(r.ok).toBe(true);
    const sent = [...w.pay.pending.values()].map((p) => p.period);
    expect(sent).toEqual([order.id]);
  });
  it("puts the order id on the invoice of a paid order", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    const r = await w.flow.markPaid(client, order.id, "operator-1");
    if (!r.ok) throw new Error(r.message);
    const inv = await w.book.invoice(client, r.invoice);
    expect(inv?.order).toBe(order.id);
  });
});
