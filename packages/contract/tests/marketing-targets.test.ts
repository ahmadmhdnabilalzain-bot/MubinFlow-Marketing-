import { describe, expect, it } from "vitest";
import {
  MarketingGrowthTargets,
  MarketingMeasurementPlan, MarketingPublishedFigures,
  marketingTargetRowsEqual,
} from "../src";
import { loadFixture, withPath } from "./marketing-fixture";

const plan = loadFixture("measurement-plan");
const aims = plan.body.growthTargets;
const row = aims.rows[0];
const record = (edit: (r: any) => void = () => {}) => {
  const r: any = { client: "rimal-roastery", period: "2026-12-01-31d",
    version: 1, startsOn: "2026-12-07", chosen: "standard",
    computedAt: "2026-12-06T09:00:00.000Z",
    tiers: ["lean", "standard", "ambitious"].map((tier) => ({ tier,
      rows: structuredClone(aims.rows),
      noBasisYet: structuredClone(aims.noBasisYet) })) };
  edit(r);
  return MarketingGrowthTargets.safeParse(r).success;
};

describe("the targets record", () => {
  it("holds a set of rows for each tier", () => {
    expect(record()).toBe(true);
  });
  it.each([
    ["a tier twice", (r: any) => { r.tiers[1].tier = "lean"; }],
    ["a chosen tier with no rows", (r: any) => {
      r.tiers.pop(); r.chosen = "ambitious"; }],
    ["a measure twice in a tier", (r: any) => {
      r.tiers[0].rows.push(r.tiers[0].rows[0]); }],
    ["a row with low above high", (r: any) => {
      r.tiers[0].rows[0].low.d30 = 9e9; }],
  ])("refuses %s", (_n, edit) => {
    expect(record(edit)).toBe(false);
  });
});

describe("the plan carries rows", () => {
  const takes = (path: string, v: unknown) => MarketingMeasurementPlan
    .safeParse(withPath(plan, path, v)).success;
  it("accepts the example with its rows", () => {
    expect(MarketingMeasurementPlan.safeParse(plan).success).toBe(true);
  });
  it("refuses a plan with no growth targets", () => {
    expect(takes("body.growthTargets", undefined)).toBe(false);
  });
  it("refuses a row that guarantees", () => {
    expect(takes("body.growthTargets.rows.0.basis",
      "We guarantee 30 days of this.")).toBe(false);
  });
  it("compares rows whatever the order of their keys", () => {
    const flipped = Object.fromEntries(Object.entries(row).reverse());
    expect(marketingTargetRowsEqual([row], [flipped])).toBe(true);
    expect(marketingTargetRowsEqual([row],
      [{ ...row, readBy: "someone else" }])).toBe(false);
  });
});

describe("published figures", () => {
  const good = { version: 1, updatedOn: "2026-12-01", rows: [{
    measure: "cost for a thousand reached", platform: "instagram",
    low: 12, high: 20, unit: "aed", address: "https://example.com/r",
    readOn: "2026-12-01", validDays: 90 }] };
  it("carries an address, a date and how long it holds", () => {
    expect(MarketingPublishedFigures.safeParse(good).success).toBe(true);
    for (const k of ["address", "readOn", "validDays"]) {
      const r = structuredClone(good) as any;
      delete r.rows[0][k];
      expect(MarketingPublishedFigures.safeParse(r).success).toBe(false);
    }
  });
});
