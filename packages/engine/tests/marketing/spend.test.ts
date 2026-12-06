import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  marketingFils,
  marketingMoneyFrom,
  marketingSpendCheck,
} from "../../src/marketing/spend";
import type { MarketingSpendInput } from "../../src/marketing/spend";
import { uid } from "./outward-kit";

const base = (over: Partial<MarketingSpendInput> = {}):
  MarketingSpendInput => ({ amount: "100.00", budget: "1000.00",
  campaigns: [], actions: [], ...over });
const camp = (n: number, total: string, totalEnforced = true) =>
  ({ id: uid(n), total, totalEnforced });
type Open = MarketingSpendInput["actions"][number];
const stored = (n: number, amount: string,
  state: Open["state"] = "stored"): Open => ({ id: uid(n), amount, state });

describe("money in whole fils", () => {
  it("converts both ways", () => {
    expect(marketingFils("12.34")).toBe(1234);
    expect(marketingFils("0.05")).toBe(5);
    expect(marketingMoneyFrom(1234)).toBe("12.34");
    expect(marketingMoneyFrom(5)).toBe("0.05");
    expect(marketingMoneyFrom(100000)).toBe("1000.00");
  });
  it("round-trips every amount", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 99_999_999_999 }),
      (n) => marketingFils(marketingMoneyFrom(n)) === n));
  });
});

describe("the spend check", () => {
  it("allows an amount within the budget and reports what remains", () => {
    expect(marketingSpendCheck(base())).toEqual({ ok: true,
      committed: "0.00", remaining: "900.00" });
  });
  it("allows spending the budget to the last fil", () => {
    expect(marketingSpendCheck(base({ amount: "1000.00" })))
      .toMatchObject({ ok: true, remaining: "0.00" });
    expect(marketingSpendCheck(base({ amount: "1000.01" })))
      .toMatchObject({ ok: false, code: "above-budget",
        remaining: "1000.00" });
  });
  it("counts the enforced totals of campaigns created", () => {
    const r = marketingSpendCheck(base({ campaigns: [camp(1, "400.00"),
      camp(2, "300.00")], amount: "300.00" }));
    expect(r).toMatchObject({ ok: true, committed: "700.00",
      remaining: "0.00" });
    expect(marketingSpendCheck(base({ campaigns: [camp(1, "400.00"),
      camp(2, "300.00")], amount: "300.01" })).ok).toBe(false);
  });
  it("does not count a total the platform does not enforce", () => {
    expect(marketingSpendCheck(base({
      campaigns: [camp(1, "900.00", false)] }))).toMatchObject({ ok: true,
      committed: "0.00" });
  });
  it("counts a campaign once", () => {
    const r = marketingSpendCheck(base({
      campaigns: [camp(1, "400.00"), camp(1, "400.00")] }));
    expect(r).toMatchObject({ ok: true, committed: "400.00" });
  });
  it("counts stored, held, leased and done actions, not the rest", () => {
    const actions = [stored(1, "100.00"), stored(2, "50.00", "held"),
      stored(3, "25.00", "leased"), stored(4, "10.00", "done"),
      stored(5, "999.00", "failed"), stored(6, "999.00", "refused"),
      stored(7, "999.00", "cancelled")];
    expect(marketingSpendCheck(base({ actions }))).toMatchObject({
      ok: true, committed: "185.00", remaining: "715.00" });
  });
  it("does not count the action being checked twice", () => {
    const actions = [stored(1, "100.00")];
    expect(marketingSpendCheck(base({ actions, self: uid(1) })))
      .toMatchObject({ committed: "0.00" });
  });
  it("refuses an invalid request without throwing", () => {
    for (const bad of [{ amount: "10" }, { budget: "x" }, { campaigns: 1 },
      { actions: [{ id: "x" }] }]) {
      const r = marketingSpendCheck({ ...base(), ...(bad as object) } as
        MarketingSpendInput);
      expect(r).toMatchObject({ ok: false, code: "invalid-request" });
    }
    expect(marketingSpendCheck(null as never).ok).toBe(false);
  });
  it("a budget already used up remains zero, never negative", () => {
    const r = marketingSpendCheck(base({ budget: "100.00",
      campaigns: [camp(1, "400.00")] }));
    expect(r).toMatchObject({ ok: false, remaining: "0.00" });
  });
});

describe("however the spend is split", () => {
  it("the sum of allowed actions never passes the budget", () => {
    const amount = fc.integer({ min: 0, max: 40_000 });
    fc.assert(fc.property(fc.array(amount, { maxLength: 40 }),
      fc.integer({ min: 0, max: 200_000 }), (parts, budget) => {
        let spent = 0;
        const actions: Open[] = [];
        parts.forEach((p, n) => {
          const r = marketingSpendCheck({ amount: marketingMoneyFrom(p),
            budget: marketingMoneyFrom(budget), campaigns: [],
            actions });
          if (r.ok) {
            spent += p;
            actions.push(stored(n + 1, marketingMoneyFrom(p)));
            expect(marketingFils(r.remaining)).toBe(budget - spent);
          }
          expect(spent).toBeLessThanOrEqual(budget);
        });
      }), { numRuns: 500 });
  });
});
