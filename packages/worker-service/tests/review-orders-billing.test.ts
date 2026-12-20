// Review (LEDGER 4vd): a verified payment pays the order it names, and
// no other. A record made for one order never pays another.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import {
  markSocialPaid, openSocialOrder, recordsPorts,
} from "../src/social-order-store";

const event = { id: "evt_1", amount: 150_000, currency: "AED",
  at: "2026-12-21T08:00:00.000Z" };

describe("markSocialPaid", () => {
  it("does not pay an order the payment record does not name",
    async () => {
      const r = memoryRecords();
      for (const o of ["o1", "o2"]) await openSocialOrder(r, { client: "c",
        order: o, business: "Bakery", count: 3, regulated: false });
      await expect(markSocialPaid(r, "c", "o1",
        { order: "o2", paid: true, event })).rejects.toThrow(/o2/);
      const p = recordsPorts(r, {} as never);
      expect((await p.facts("c", "o1")).paid).toBe(false);
      expect((await p.facts("c", "o2")).paid).toBe(false);
    });
  it("still pays the order it names, once", async () => {
    const r = memoryRecords();
    await openSocialOrder(r, { client: "c", order: "o1",
      business: "Bakery", count: 3, regulated: false });
    await markSocialPaid(r, "c", "o1", { order: "o1", paid: true, event });
    await markSocialPaid(r, "c", "o1", { order: "o1", paid: true,
      event: { ...event, id: "evt_2" } });
    const f = await recordsPorts(r, {} as never).facts("c", "o1");
    expect(f.paid).toBe(true);
  });
});
