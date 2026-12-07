import { describe, expect, it } from "vitest";
import {
  marketingExpectation, marketingPlanSizing,
} from "../../src/marketing/expectation";
import type {
  MarketingSizingInput,
} from "../../src/marketing/expectation";
import { CAPS, MIX, RATE, TABLE, TODAY } from "./e6-kit";

const base = (over: Partial<MarketingSizingInput> = {}):
  MarketingSizingInput => ({
  budget: "1000.00", spanDays: 30, multiplier: 3, rate: RATE,
  choice: { mode: "ticked", kinds: ["short-video", "image"] },
  mix: MIX, costTable: TABLE, today: TODAY, capabilities: CAPS,
  unitsEach: { "short-video": 15 }, ...over,
});
const run = (over?: Partial<MarketingSizingInput>) => {
  const r = marketingPlanSizing(base(over));
  if (!r.ok) throw new Error(r.code);
  return r;
};
const total = (p: { perKind: { count: number }[] }) =>
  p.perKind.reduce((a, k) => a + k.count, 0);

describe("marketingPlanSizing", () => {
  it("sizes the month and the week from the stated budget", () => {
    const r = run();
    expect(r.asked).toEqual(r.perMonth);
    expect(total(r.perWeek)).toBeGreaterThan(0);
    expect(total(r.perWeek)).toBeLessThan(total(r.perMonth));
    expect(r.perWeek.budget).toBe("233.33");
  });
  it("gives a client who asks for one week one week", () => {
    const r = run({ spanDays: 7 });
    expect(r.asked.days).toBe(7);
    expect(r.asked.budget).toBe("1000.00");
    const direct = marketingExpectation(base());
    expect(direct.ok && direct.perKind).toEqual(r.asked.perKind);
    expect(r.perWeek).toEqual(r.asked);
    expect(r.perMonth.days).toBe(30);
  });
  it("shows a reason for every kind it holds and every kind left out", () => {
    const r = run({ choice: { mode: "ticked",
      kinds: ["short-video", "long-video"] } });
    expect(r.asked.reasons.some((x) => /cost table version/.test(x)))
      .toBe(true);
    expect(r.asked.reasons.some((x) => /^long-video: /.test(x))).toBe(true);
  });
  it("never holds more than the budget it was given", () => {
    for (const span of [1, 7, 14, 30, 90]) {
      const r = run({ spanDays: span });
      for (const p of [r.asked, r.perWeek, r.perMonth]) {
        const spent = p.perKind.reduce(
          (a, k) => a + Number(k.totalPrice.replace(".", "")), 0);
        expect(spent).toBeLessThanOrEqual(
          Number(p.budget.replace(".", "")));
      }
    }
  });
  it("is the same for the same inputs", () => {
    expect(run()).toEqual(run());
  });
  it.each([0, -3, 1.5, 400, Number.NaN])("refuses %s days", (d) => {
    const r = marketingPlanSizing(base({ spanDays: d }));
    expect(r.ok ? "ok" : r.code).toBe("bad-span");
  });
  it("refuses a budget that is not an amount", () => {
    const r = marketingPlanSizing(base({ budget: "lots" }));
    expect(r.ok ? "ok" : r.code).toBe("bad-budget");
  });
});
