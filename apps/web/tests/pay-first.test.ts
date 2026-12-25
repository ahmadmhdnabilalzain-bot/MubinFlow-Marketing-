// LEDGER 4re, 4qq, 4qx: payment is asked only after the brief is
// confirmed; it opens the design work; the order waits at payment
// with no price; paid comes only from the signed Stripe event.
import { beforeAll, describe, expect, it } from "vitest";
import { orderPaid } from "@payroll/engine/marketing";
import { marketingOrderFacts } from "@payroll/marketing/marketing";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { CLIENT, jobWorld, seedBrief } from "./job-world";
import { payByEvent } from "./pay-by-event";

type W = Awaited<ReturnType<typeof jobWorld>>;
const go = (w: W) => w.w.flow.pay(CLIENT, w.orderId,
  { success: "/ok", cancel: "/no" });
const paid = async (w: W) => {
  const f = await marketingOrderFacts(w.kit.ports.store, CLIENT, w.job);
  return orderPaid(f.order, f.orders).ok;
};

describe("4re: payment is asked only after the brief is confirmed", () => {
  let w: W;
  beforeAll(async () => { w = await jobWorld({ list: true, brief: false }); },
  120_000);
  it("refuses before the brief is confirmed and opens no page", async () => {
    expect(await go(w)).toMatchObject({ ok: false,
      code: "list-not-complete" });
    expect(w.w.pending.size).toBe(0);
    expect(await paid(w)).toBe(false);
  });
  it("asks after the brief is confirmed, then the event pays", async () => {
    await seedBrief(w.kit, w.job, w.orderId);
    expect(await go(w)).toMatchObject({ ok: true });
    expect(await paid(w)).toBe(false);
    await payByEvent(w.w, CLIENT, w.orderId);
    expect(await paid(w)).toBe(true);
  });
});

describe("the client is told, in English and in formal Arabic", () => {
  it("has the same keys in both languages, none empty", () => {
    expect(Object.keys(ar.payFirst).sort())
      .toEqual(Object.keys(en.payFirst).sort());
    for (const k of Object.keys(en.payFirst) as
      (keyof typeof en.payFirst)[]) {
      expect(en.payFirst[k].length).toBeGreaterThan(10);
      expect(/[؀-ۿ]/.test(ar.payFirst[k])).toBe(true);
    }
  });
  it("says that payment opens the design work", () => {
    expect(en.payFirst.title).toMatch(/payment opens the design work/i);
    expect(ar.payFirst.opens).toContain("الدفع هو ما يفتح العمل على التصميم");
  });
  it("holds no dialect word: formal Modern Standard Arabic (4rh)", () => {
    const text = Object.values(ar.payFirst).join(" ");
    for (const w of ["شلون", "ليش", "هلق", "إيش", "وين", "دحين"]) {
      expect(text).not.toContain(w);
    }
  });
});
