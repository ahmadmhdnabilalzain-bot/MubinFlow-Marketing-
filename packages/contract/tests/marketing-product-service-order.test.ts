import { describe, expect, it } from "vitest";
import {
  MarketingCharge, MarketingServiceOrder,
} from "../src";

const id = (n: number) => `00000000-0000-4000-8000-${String(n)
  .padStart(12, "0")}`;
const owner = { userId: "u1", name: "Sam", role: "client-owner" };
const estimate = { sheetDate: "2026-12-11", rateDate: "2026-12-11",
  price: "1200.00", roundsSold: 2, roundsPrice: "200.00",
  lines: [{ label: "logo routes", count: 2 }] };
const base = { id: id(1), client: "demo-cafe", route: "logo",
  inquiry: "brief-1", openedAt: "2026-12-11T08:00:00Z" };
const terms = { version: "svc-1", wordingHash: "a".repeat(64), by: owner,
  at: "2026-12-11T08:05:00Z" };

describe("service order", () => {
  it("holds an inquiry with no estimate", () => {
    expect(MarketingServiceOrder.safeParse({ ...base,
      state: "inquiry" }).success).toBe(true);
  });
  it("an estimated order needs its estimate, not a charge", () => {
    const ok = { ...base, state: "estimated", estimate };
    expect(MarketingServiceOrder.safeParse(ok).success).toBe(true);
    expect(MarketingServiceOrder.safeParse({ ...base,
      state: "estimated" }).success).toBe(false);
    expect(MarketingServiceOrder.safeParse({ ...ok,
      charge: id(2) }).success).toBe(false); // no terms accepted
    expect(MarketingServiceOrder.safeParse({ ...ok, terms,
      charge: id(2) }).success).toBe(true); // a pending link
    expect(MarketingServiceOrder.safeParse({ ...ok, terms,
      paidAt: "2026-12-11T08:06:00Z" }).success).toBe(false);
  });
  it("a paid order holds charge, terms and date", () => {
    const paid = { ...base, state: "paid", estimate, terms,
      charge: id(2), paidAt: "2026-12-11T08:06:00Z" };
    expect(MarketingServiceOrder.safeParse(paid).success).toBe(true);
    const { terms: _t, ...noTerms } = paid;
    expect(MarketingServiceOrder.safeParse(noTerms).success).toBe(false);
  });
  it("only two revision rounds are sold", () => {
    expect(MarketingServiceOrder.safeParse({ ...base, state: "estimated",
      estimate: { ...estimate, roundsSold: 1 } }).success).toBe(false);
  });
  it("the rounds line is part of the price", () => {
    expect(MarketingServiceOrder.safeParse({ ...base, state: "estimated",
      estimate: { ...estimate, roundsPrice: "1200.00" } }).success)
      .toBe(false);
  });
  it("a service charge equals its amount", () => {
    const c = { id: id(3), client: "demo-cafe", providerRef: "k",
      amount: "1200.00", state: "pending", chargedAt: "2026-12-11T08:06:00Z",
      for: { kind: "service", order: id(1), serviceAmount: "1200.00" } };
    expect(MarketingCharge.safeParse(c).success).toBe(true);
    expect(MarketingCharge.safeParse({ ...c, amount: "1100.00" }).success)
      .toBe(false);
  });
});
