// "Tired only when cost rises too": the cost of the 7 days before comes
// from the ads reader's earlier rows, matched ad by ad.
import { describe, expect, it } from "vitest";
import { readCreativeRows } from "../src";

const row = (adId: string, spend: number | null, conversions: number) =>
  ({ adId, network: "meta", variantId: null, traits: {}, spend,
    currency: "AED", impressions: 5000, clicks: 50, conversions,
    frequency: 4 });

describe("the cost before", () => {
  it("is filled from the earlier rows of the same ad", () => {
    const { rows, notRead } = readCreativeRows([row("a", 100, 5)],
      [row("a", 100, 10), row("b", 90, 3)]);
    expect(rows[0]!.costPerResultBefore).toBe(10);
    expect(notRead).toEqual([]);
  });
  it("is null when the ad had no spend or result before", () => {
    const { rows } = readCreativeRows([row("a", 100, 5), row("c", 1, 1)],
      [row("a", 100, 0), row("c", null, 2)]);
    expect(rows.map((r) => r.costPerResultBefore)).toEqual([null, null]);
  });
  it("lists an earlier row it cannot read", () => {
    expect(readCreativeRows([row("a", 1, 1)], [{ adId: "a" }]).notRead[0]!
      .what).toBe("earlier row 1");
  });
});
