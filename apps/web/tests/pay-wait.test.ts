// LEDGER 4qq, 4re: with payments off or no price set, the order waits
// at payment and nothing beyond it runs. One world per file.
import { beforeAll, describe, expect, it } from "vitest";
import { orderPaid } from "@payroll/engine/marketing";
import { marketingOrderFacts } from "@payroll/marketing/marketing";
import { paymentsOn } from "../src/server/flags";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
const go = (w: W) => w.w.flow.pay(CLIENT, w.orderId,
  { success: "/ok", cancel: "/no" });
const paid = async (w: W) => {
  const f = await marketingOrderFacts(w.kit.ports.store, CLIENT, w.job);
  return orderPaid(f.order, f.orders).ok;
};

describe("4qq: no price or payments off: the order waits at payment",
() => {
  let w: W;
  beforeAll(async () => { w = await jobWorld({ list: true, price: false }); },
  120_000);
  it("payments are off: refused, even with the brief confirmed",
    async () => {
      const before = process.env["MARKETING_PAYMENTS"];
      process.env["MARKETING_PAYMENTS"] = "0";
      try {
        expect(paymentsOn()).toBe(false);
        expect(await go(w)).toMatchObject({ ok: false,
          code: "payments-off" });
      } finally {
        if (before === undefined) delete process.env["MARKETING_PAYMENTS"];
        else process.env["MARKETING_PAYMENTS"] = before;
      }
    });
  it("no price is set: refused, no page, nothing runs past it",
    async () => {
      expect(await go(w)).toMatchObject({ ok: false, code: "no-price" });
      expect(w.w.pending.size).toBe(0);
      expect(await paid(w)).toBe(false);
    });
});
