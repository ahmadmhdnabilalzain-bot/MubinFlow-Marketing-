// LEDGER 4hn: the client's monthly ad-spend figure is stored at
// intake, and the agency refuses spend above it.
import { describe, expect, it } from "vitest";
import { spendWithinMonthly } from "../../src/marketing/spend-watch";
import type { SpendDay } from "../../src/marketing/spend-watch-types";

const day = (date: string, spend: number): SpendDay => ({ date,
  platform: "tiktok", campaignId: "c1", campaignName: "Spring", spend,
  currency: "AED", impressions: 1000, clicks: 50, conversions: 2 });
const rows = [day("2027-01-02", 400), day("2027-01-09", 350),
  day("2026-12-30", 900)];

describe("the client's monthly ad-spend figure", () => {
  it("allows a spend inside the figure and says what is left", () => {
    expect(spendWithinMonthly(1000, "2027-01", rows, 250))
      .toEqual({ ok: true, left: 0 });
  });
  it("refuses a spend that takes the month above it", () => {
    const r = spendWithinMonthly(1000, "2027-01", rows, 250.01);
    expect(r).toMatchObject({ ok: false, code: "over-monthly-figure" });
  });
  it("counts only the month asked about", () => {
    expect(spendWithinMonthly(800, "2027-01", rows, 50))
      .toMatchObject({ ok: true });
  });
  it("refuses when no figure was given", () => {
    expect(spendWithinMonthly(0, "2027-01", [], 1))
      .toMatchObject({ ok: false });
  });
});
