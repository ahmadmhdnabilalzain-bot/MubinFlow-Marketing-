// The shared ad-spend shape and the helpers the readers use.
import { describe, expect, it } from "vitest";
import {
  AdSpendRow, adSpendCheck, adSpendCount, adSpendNumber, adSpendSpans,
} from "../src";

const row = { date: "2026-12-01", platform: "tiktok", campaignId: "9",
  campaignName: "Eid", spend: 1.5, currency: "AED", impressions: 10,
  clicks: null, conversions: null };

describe("ad spend shape", () => {
  it("takes a row with counts not given as null", () => {
    expect(AdSpendRow.parse(row).clicks).toBeNull();
  });
  it("refuses a bad day, currency, negative spend or extra field", () => {
    for (const bad of [{ date: "1 Dec" }, { currency: "dirham" },
      { spend: -1 }, { extra: 1 }, { impressions: 1.5 }]) {
      expect(AdSpendRow.safeParse({ ...row, ...bad }).success).toBe(false);
    }
  });
  it("reads numbers strictly: '-' and text are not figures", () => {
    expect(adSpendNumber("12.50")).toBe(12.5);
    expect(adSpendNumber("-")).toBeUndefined();
    expect(adSpendNumber("")).toBeUndefined();
    expect(adSpendNumber(-3)).toBeUndefined();
    expect(adSpendCount("7")).toBe(7);
    expect(adSpendCount("7.5")).toBeNull();
    expect(adSpendCount(undefined)).toBeNull();
  });
  it("names why a row fails", () => {
    const c = adSpendCheck({ ...row, currency: "x" });
    expect(c.ok).toBe(false);
    expect(!c.ok && c.why).toContain("currency");
  });
  it("cuts a span, both ends included", () => {
    expect(adSpendSpans("2026-12-01", "2026-12-03", 30)).toEqual([
      { from: "2026-12-01", to: "2026-12-03" }]);
    expect(adSpendSpans("2026-10-01", "2026-12-01", 30)).toEqual([
      { from: "2026-10-01", to: "2026-10-30" },
      { from: "2026-10-31", to: "2026-11-29" },
      { from: "2026-11-30", to: "2026-12-01" }]);
  });
});
