import { describe, expect, it } from "vitest";
import {
  marketingPeriodFrom, marketingPeriodHas, marketingPeriodKey,
  marketingPeriodOf, MarketingPlanPeriod,
} from "../src/marketing-period";

describe("the period of a plan (LEDGER 4nr)", () => {
  it("is a start, an end and a length, both ends counted", () => {
    expect(marketingPeriodFrom("2026-12-20", 45)).toEqual(
      { start: "2026-12-20", end: "2027-02-02", days: 45 });
    expect(marketingPeriodFrom("2026-12-20", 1)?.end).toBe("2026-12-20");
  });
  it("is refused for a bad start or a length out of range", () => {
    expect(marketingPeriodFrom("2026-02-30", 10)).toBeNull();
    expect(marketingPeriodFrom("2026-12-20", 0)).toBeNull();
    expect(marketingPeriodFrom("2026-12-20", 367)).toBeNull();
    expect(marketingPeriodFrom("2026-12-20", 4.5)).toBeNull();
  });
  it("keeps its key both ways", () => {
    const p = marketingPeriodFrom("2026-12-20", 45)!;
    expect(marketingPeriodKey(p)).toBe("2026-12-20-45d");
    expect(marketingPeriodOf("2026-12-20-45d")).toEqual(p);
    expect(marketingPeriodOf("2026-12")).toBeNull();
  });
  it("holds the days from its start to its end, not the day after",
    () => {
      const k = "2026-12-20-45d";
      expect(marketingPeriodHas(k, "2026-12-20")).toBe(true);
      expect(marketingPeriodHas(k, "2027-02-02T10:00:00Z")).toBe(true);
      expect(marketingPeriodHas(k, "2026-12-19")).toBe(false);
      expect(marketingPeriodHas(k, "2027-02-03")).toBe(false);
    });
  it("refuses an object whose days do not match its ends", () => {
    expect(MarketingPlanPeriod.safeParse(
      { start: "2026-12-20", end: "2027-02-02", days: 44 }).success)
      .toBe(false);
  });
});
