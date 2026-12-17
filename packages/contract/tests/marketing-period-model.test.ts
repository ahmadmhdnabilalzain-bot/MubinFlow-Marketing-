import { describe, expect, it } from "vitest";
import {
  MarketingPeriodBudget, MarketingExpectation,
} from "../src/marketing-product-money";
import {
  MarketingPlanApproval, MarketingTopUp,
} from "../src/marketing-product-billing";
import { MarketingServicePrice } from "../src/marketing-product-records";
import { MarketingSignupOrder } from "../src/marketing-product-signup";
import { MarketingTask } from "../src/marketing-product-agent";
import { product } from "./marketing-product-fixture";

// LEDGER 4nr: the owner sells no monthly plans. A plan, its order, its
// approval, its budget and its price rows are for a period the client
// chose (a start and days), never for a calendar month. Each rule below
// fails if a record is keyed by month again.
const MONTH = "2026-12";
const ok = (s: { safeParse(v: unknown): { success: boolean } }, v: unknown) =>
  s.safeParse(v).success;

const KEYED = [
  ["the plan approval", MarketingPlanApproval, "plan-approval"],
  ["the top-up", MarketingTopUp, "top-up"],
  ["the period budget", MarketingPeriodBudget, "period-budget"],
  ["the expectation", MarketingExpectation, "expectation"],
  ["the task", MarketingTask, "task"],
] as const;

describe("4nr: a record of the plan is keyed by a period, not a month", () => {
  it.each(KEYED)("%s takes a period and refuses a month",
    (_n, schema, name) => {
      const good = product(name);
      expect(ok(schema, good), "its fixture").toBe(true);
      expect(ok(schema, { ...good, period: MONTH })).toBe(false);
      expect(ok(schema, { ...good, period: "2026-12-20-45d" })).toBe(true);
    });
  it("the price row of a service takes a period and refuses a month", () => {
    const row = { client: "sample-cafe", service: "search",
      priceForPeriod: "1500.00", tier: "growth",
      writtenAt: "2026-12-06T09:00:00Z" };
    expect(ok(MarketingServicePrice,
      { ...row, period: "2026-12-20-45d" })).toBe(true);
    expect(ok(MarketingServicePrice, { ...row, period: MONTH })).toBe(false);
  });
  it("the price row says no month either", () => {
    const row = { client: "sample-cafe", service: "search",
      period: "2026-12-20-45d", tier: "growth",
      writtenAt: "2026-12-06T09:00:00Z" };
    expect(ok(MarketingServicePrice, { ...row, monthlyPrice: "1500.00" }))
      .toBe(false);
  });
  it("an order holds a period of days, and no month", () => {
    const order = product("signup-order");
    expect(ok(MarketingSignupOrder, order)).toBe(true);
    expect(order.period).toEqual(
      { start: "2026-12-20", end: "2027-02-02", days: 45 });
    const { period: _p, ...rest } = order;
    expect(ok(MarketingSignupOrder, { ...rest, month: MONTH })).toBe(false);
    expect(ok(MarketingSignupOrder, { ...order, month: MONTH })).toBe(false);
    expect(ok(MarketingSignupOrder, { ...order, period: MONTH })).toBe(false);
  });
  it("an order whose days do not match its ends is refused", () => {
    const order = product("signup-order");
    const bad = { ...order, period: { ...order.period, days: 30 } };
    expect(ok(MarketingSignupOrder, bad)).toBe(false);
  });
  it("any length of days from 1 to 366 is a period, not only a month", () => {
    for (const d of [1, 7, 14, 45, 90, 366]) {
      expect(ok(MarketingPeriodBudget,
        { ...product("period-budget"), period: `2026-12-01-${d}d` }), `${d}`)
        .toBe(true);
    }
  });
});
