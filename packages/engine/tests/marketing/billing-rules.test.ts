import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  MARKETING_OPEN_PIECE_STATES, marketingChargeCounts,
  marketingClaimMark, marketingClaimVerdict, marketingEventEffect,
  marketingNextInvoiceSeq,
  marketingNextPeriod,
  marketingPieceClass, marketingPlanInForce, marketingRenewalDue,
} from "../../src/marketing";

describe("piece class", () => {
  it.each([
    ["reserved", false, false, "open"], ["published", false, true, "open"],
    ["planned", false, false, "none"], ["dropped", false, false, "dropped"],
    ["dropped", true, true, "dropped"], ["settled", true, true, "delivered"],
    ["settled", true, false, "dropped"],
  ])("%s settled=%s accepted=%s is %s", (state, settled, accepted, want) => {
    expect(marketingPieceClass({ state, settled, accepted })).toBe(want);
  });
  it("calls every open state open", () => {
    for (const state of MARKETING_OPEN_PIECE_STATES) {
      expect(marketingPieceClass({ state, settled: false,
        accepted: false })).toBe("open");
    }
  });
});

describe("charge counts and plan in force", () => {
  it("counts only a paid charge", () => {
    expect(["succeeded", "refunded"].every(marketingChargeCounts)).toBe(true);
    expect(["pending", "failed", ""].some(marketingChargeCounts))
      .toBe(false);
  });
  it("is in force when approved and paid, or nothing to charge", () => {
    const f = marketingPlanInForce;
    expect(f({ approved: true, chargeState: "succeeded",
      nothingToCharge: false })).toBe(true);
    expect(f({ approved: true, chargeState: "pending",
      nothingToCharge: false })).toBe(false);
    expect(f({ approved: true, nothingToCharge: false })).toBe(false);
    expect(f({ approved: true, nothingToCharge: true })).toBe(true);
    expect(f({ approved: false, chargeState: "succeeded",
      nothingToCharge: true })).toBe(false);
  });
});

describe("claim verdict", () => {
  const v = marketingClaimVerdict;
  it("reads what is held for an attempt", () => {
    expect(v({ held: null, approval: "a" })).toBe("new");
    expect(v({ held: { state: "failed", approval: "b" }, approval: "a" }))
      .toBe("next");
    expect(v({ held: { state: "pending", approval: "a" }, approval: "a" }))
      .toBe("resume");
    expect(v({ held: { state: "succeeded", approval: "a" },
      approval: "a" })).toBe("done");
    expect(v({ held: { state: "pending", approval: "b" }, approval: "a" }))
      .toBe("busy");
    expect(v({ held: { state: "succeeded", approval: "b" },
      approval: "a" })).toBe("busy");
  });
});

describe("event effect", () => {
  const e = (kind: any, stored: string, provider: string | null = null,
    sameAmount = true) => marketingEventEffect({ kind, stored, provider,
    sameAmount });
  it("never trusts an amount that differs", () => {
    for (const k of ["charge.succeeded", "charge.failed",
      "charge.refunded", "dispute.opened"]) {
      expect(e(k, "pending", "succeeded", false)).toEqual({
        effect: "mismatch", notice: "amount-mismatch", next: null });
    }
  });
  it("pays a pending charge only when the provider agrees", () => {
    expect(e("charge.succeeded", "pending", "succeeded")).toMatchObject(
      { effect: "succeeded", next: "succeeded" });
    expect(e("charge.succeeded", "pending", "pending")).toMatchObject(
      { effect: "noticed", notice: "charge-disagrees", next: null });
    expect(e("charge.succeeded", "pending", null)).toMatchObject(
      { next: null });
  });
  it("closes a pending charge on failure, notices otherwise", () => {
    expect(e("charge.failed", "pending")).toMatchObject(
      { effect: "failed", next: "failed" });
    expect(e("charge.failed", "succeeded")).toMatchObject(
      { notice: "charge-disagrees", next: null });
    expect(e("charge.failed", "failed")).toMatchObject({ effect: "none" });
  });
  it("only ever notices on a refund or a dispute", () => {
    expect(e("charge.refunded", "succeeded")).toMatchObject(
      { notice: "refund-outside", next: null });
    expect(e("charge.refunded", "refunded")).toMatchObject(
      { effect: "none" });
    expect(e("dispute.opened", "succeeded")).toMatchObject(
      { notice: "charge-disputed" });
    expect(e("dispute.closed", "succeeded")).toMatchObject(
      { effect: "none" });
  });
  it("changes a paid charge's state in no case", () => {
    const kinds = ["charge.succeeded", "charge.failed", "charge.refunded",
      "dispute.opened", "dispute.closed"];
    fc.assert(fc.property(fc.constantFrom(...kinds),
      fc.constantFrom("succeeded", "refunded"),
      fc.constantFrom("succeeded", "failed", "pending", null), fc.boolean(),
      (k, stored, provider, same) => {
        expect(e(k, stored, provider, same).next).toBe(null);
      }));
  });
});

describe("next period and renewal", () => {
  it("steps a period, over the year end", () => {
    expect(marketingNextPeriod("2026-11")).toEqual(
      { ok: true, period: "2026-12" });
    expect(marketingNextPeriod("2026-12")).toEqual(
      { ok: true, period: "2027-01" });
    expect(marketingNextPeriod("2026-13")).toMatchObject(
      { ok: false, code: "bad-period" });
  });
  it("is due once the days have come", () => {
    expect(marketingRenewalDue({ daysLeft: 6, daysBefore: 5 }))
      .toBe(false);
    expect(marketingRenewalDue({ daysLeft: 5, daysBefore: 5 })).toBe(true);
    expect(marketingRenewalDue({ daysLeft: -2, daysBefore: 5 })).toBe(true);
    expect(marketingRenewalDue({ daysLeft: 1, daysBefore: -1 }))
      .toBe(false);
    expect(marketingRenewalDue({ daysLeft: 1.5, daysBefore: 5 }))
      .toBe(false);
  });
});

describe("next invoice number", () => {
  const f = (shown: string[], year = 2026, issuer = "operator-own") =>
    marketingNextInvoiceSeq({ shown, issuer, year });
  it("is one above the highest of the issuer and year", () => {
    expect(f([])).toBe(1);
    expect(f(["INV-operator-own-2026-00001", "INV-operator-own-2026-00007",
      "INV-operator-own-2026-00003"])).toBe(8);
    expect(f(["INV-operator-own-2025-00099", "junk",
      "INV-other-2026-00050", "INV-operator-own-2026-x"])).toBe(1);
    expect(f(["INV-operator-own-2026-00001"], 2027)).toBe(1);
  });
  it("never repeats a number given", () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 1, max: 99999 }),
      { maxLength: 8 }), (ns) => {
      const shown = ns.map((n) => `INV-operator-own-2026-${String(n)
        .padStart(5, "0")}`);
      expect(ns.includes(f(shown))).toBe(false);
    }));
  });
});

describe("claim mark", () => {
  it("reads a claim's provider reference", () => {
    const m = (providerRef: string) => marketingClaimMark({
      chargeId: "c1", providerRef });
    expect(m("c1")).toBe("running");
    expect(m("timeout-c1")).toBe("resumable");
    expect(m("ch_9")).toBe("answered");
    expect(m("timeout-c2")).toBe("answered");
  });
});
