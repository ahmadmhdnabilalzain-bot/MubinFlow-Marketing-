import { describe, expect, it } from "vitest";
import { marketingPeriodOrderId, MarketingOrderId } from "@payroll/contract";
import { payByEvent, signedUp, world } from "./kit";

// LEDGER 4lt, 4nr: every sale has an order id; a plan is one order for
// the period the client chose; the payment page and invoice carry it.
describe("an order id on every sale", () => {
  it("makes a plan the order of its period", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    expect(order.period).toEqual(
      { start: "2026-12-20", end: "2027-02-02", days: 45 });
    expect(order.id).toBe(marketingPeriodOrderId(client, order.period));
    expect(order.id).toBe(`${client}-2026-12-20-45d`);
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
    await payByEvent(w, client, order.id);
    const paid = await w.book.order(client, order.id);
    const inv = await w.book.invoice(client, paid!.invoice!);
    expect(inv?.order).toBe(order.id);
  });
});
