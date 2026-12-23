// Cost per result: an ad that spent and got nothing is the worst, not
// absent; money in two currencies is never added or compared.
import { describe, expect, it } from "vitest";
import { briefSeeds, rankAds, traitLift, type CreativeRow } from "../src";

const ad = (adId: string, spend: number, conversions: number | null,
  over: Partial<CreativeRow> = {}): CreativeRow => ({ adId,
  network: "meta", variantId: null, traits: { hook: "price" }, spend,
  currency: "AED", impressions: 5000, clicks: 100, conversions,
  frequency: 1, ...over });
const cpa = { metric: "cpa" as const };

describe("ads with no result", () => {
  const rows = [ad("none", 900, 0, { traits: { hook: "question" } }),
    ad("good", 100, 10), ad("poor", 300, 3), ad("unsaid", 50, null)];
  it("stay in the order, last", () => {
    const r = rankAds(rows, cpa);
    expect(r.ranked.map((x) => [x.row.adId, x.value, x.rank]))
      .toEqual([["good", 10, 1], ["poor", 100, 2], ["none", null, 3]]);
    expect(r.notMeasured.map((x) => x.row.adId)).toEqual(["unsaid"]);
  });
  it("count against their traits and never seed a brief", () => {
    const rows2 = [...rows, ad("none2", 900, 0,
      { traits: { hook: "question" } })];
    const r = rankAds(rows2, cpa);
    const l = traitLift(r.ranked, "cpa");
    expect(l.find((x) => x.value === "question")).toMatchObject(
      { lift: null });
    expect(l.at(-1)!.value).toBe("question");
    expect(briefSeeds(r).map((s) => s.keep.hook)).not
      .toContain("question");
  });
  it("a trait's cost is its spend over its results", () => {
    const r = rankAds([ad("a", 100, 10), ad("b", 100, 0),
      ad("c", 100, 10, { traits: { hook: "new" } }),
      ad("d", 100, 10, { traits: { hook: "new" } })], cpa);
    // price: 200 over 10 = 20; all: 400 over 30.
    expect(traitLift(r.ranked, "cpa").find((x) => x.value === "price")!
      .lift).toBeCloseTo(20 / (400 / 30));
  });
});

describe("two currencies", () => {
  const rows = [ad("a1", 100, 10), ad("a2", 200, 10),
    ad("u1", 50, 10, { currency: "USD" }),
    ad("u2", 90, 10, { currency: "USD" })];
  it("are ranked apart", () => {
    const r = rankAds(rows, cpa).ranked;
    expect(r.map((x) => [x.row.adId, x.rank])).toEqual(
      [["a1", 1], ["a2", 2], ["u1", 1], ["u2", 2]]);
  });
  it("are never one sum in a trait's cost", () => {
    const l = traitLift(rankAds(rows, cpa).ranked, "cpa");
    expect(l.map((x) => [x.currency, x.lift])).toEqual(
      [["AED", 1], ["USD", 1]]);
  });
});
