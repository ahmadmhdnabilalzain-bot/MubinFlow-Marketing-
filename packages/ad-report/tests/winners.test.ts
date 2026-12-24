import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { briefSeeds, rankAds, readCreativeRows, traitLift,
  type CreativeRow } from "../src";

const fx = JSON.parse(readFileSync(new URL(
  "./fixtures/creatives-synthetic.json", import.meta.url), "utf8"));
const base = (o: Partial<CreativeRow>): CreativeRow => ({ adId: "x",
  network: "meta", variantId: null, traits: {}, spend: 100,
  currency: "AED", impressions: 5000, clicks: 100, conversions: 5,
  frequency: 1, ...o });

describe("fixture", () => {
  it("is marked synthetic and every row reads", () => {
    expect(fx.synthetic).toBe(true);
    const r = readCreativeRows(fx.rows);
    expect(r.notRead).toEqual([]);
    expect(r.rows).toHaveLength(8);
  });
  it("lists a bad row and a repeated ad id, never drops silently", () => {
    const r = readCreativeRows([base({}), base({}),
      { adId: "y" }, base({ adId: "z", clicks: -1 })]);
    expect(r.rows).toHaveLength(1);
    expect(r.notRead.map((n) => n.what)).toEqual(
      ["row 2", "row 3", "row 4"]);
    expect(r.notRead[0]!.why).toBe("the ad id repeats");
  });
});

describe("rankAds", () => {
  it("ranks the highest ctr first and cpa lowest first", () => {
    const rows = readCreativeRows(fx.rows).rows;
    expect(rankAds(rows).ranked[0]!.row.adId).toBe("a06");
    expect(rankAds(rows, { metric: "cpa" }).ranked[0]!.row.adId)
      .toBe("a01");
  });
  it("gives ties one rank and breaks them by impressions then id", () => {
    const rows = [base({ adId: "b", impressions: 5000, clicks: 100 }),
      base({ adId: "a", impressions: 5000, clicks: 100 }),
      base({ adId: "c", impressions: 9000, clicks: 180 })];
    const r = rankAds(rows).ranked;
    expect(r.map((x) => x.row.adId)).toEqual(["c", "a", "b"]);
    expect(r.map((x) => x.rank)).toEqual([1, 1, 1]);
  });
  it("holds an ad with too few or unreported impressions", () => {
    const r = rankAds([base({ adId: "lo", impressions: 600 }),
      base({ adId: "nr", impressions: null }), base({ adId: "ok" })]);
    expect(r.ranked.map((x) => x.row.adId)).toEqual(["ok"]);
    expect(r.tooFew.map((h) => h.why)).toEqual(
      ["under 1000 impressions", "impressions not reported"]);
  });
  it("never reads a null conversion count as 0", () => {
    const rows = [base({ adId: "n", conversions: null }),
      base({ adId: "z", conversions: 0 })];
    const r = rankAds(rows, { metric: "cvr" });
    expect(r.ranked.map((x) => [x.row.adId, x.value]))
      .toEqual([["z", 0]]);
    expect(r.notMeasured.map((h) => h.row.adId)).toEqual(["n"]);
    // Spent and got no result: for cost per result that is the worst.
    expect(rankAds(rows, { metric: "cpa" }).ranked
      .map((x) => [x.row.adId, x.value])).toEqual([["z", null]]);
  });
  it("flags fatigue at the stated frequency, not before", () => {
    // Cost per result is 100 / 5 = 20 now, 10 before: it has risen.
    const rose = { costPerResultBefore: 10 };
    const r = rankAds([base({ adId: "p", frequency: 2.9, ...rose }),
      base({ adId: "q", frequency: 3, ...rose }),
      base({ adId: "u", frequency: null, ...rose })]);
    const t = Object.fromEntries(r.ranked.map((x) =>
      [x.row.adId, x.tired]));
    expect(t).toEqual({ p: false, q: true, u: false });
    expect(rankAds([base({ frequency: 2, ...rose })],
      { maxFrequency: 2 }).ranked[0]!.tired).toBe(true);
  });
  it("is not tired unless cost per result has risen too", () => {
    const tired = (o: object) => rankAds([base({ frequency: 5, ...o })])
      .ranked[0]!.tired;
    expect([tired({}), tired({ costPerResultBefore: null }),
      tired({ costPerResultBefore: 20 }),
      tired({ costPerResultBefore: 19, conversions: 0 })])
      .toEqual([false, false, false, true]);
  });
});

describe("traitLift", () => {
  it("lifts a trait value above the mean, best first", () => {
    const r = rankAds(readCreativeRows(fx.rows).rows);
    const l = traitLift(r.ranked);
    expect(l[0]!.lift).toBeGreaterThan(1);
    expect(l.every((x) => x.ads >= 2)).toBe(true);
    expect(l.find((x) => x.trait === "picture" && x.value === "people")!
      .lift).toBeGreaterThan(1);
  });
  it("puts the cheaper side first for cpa", () => {
    const r = rankAds(readCreativeRows(fx.rows).rows,
      { metric: "cpa" });
    const l = traitLift(r.ranked, "cpa");
    expect(l[0]!.lift).toBeLessThan(1);
  });
  it("is empty when nothing ranks", () => {
    expect(traitLift([])).toEqual([]);
  });
});

describe("briefSeeds", () => {
  const seeds = briefSeeds(rankAds(readCreativeRows(fx.rows).rows), 3);
  it("makes three seeds from untired winners", () => {
    expect(seeds).toHaveLength(3);
    expect(seeds.map((s) => s.seed)).toEqual([1, 2, 3]);
  });
  it("names traits only: no copy, ids, spend or money", () => {
    const text = JSON.stringify(seeds);
    for (const bad of ["a0", "v0", "AED", "spend", "impressions"])
      expect(text).not.toContain(bad);
    for (const s of seeds) {
      for (const k of Object.keys(s.keep))
        expect(["hook", "cta", "picture", "family"]).toContain(k);
      if (s.vary) expect(s.keep).not.toHaveProperty(s.vary);
    }
  });
  it("skips a tired winner and rows with no traits", () => {
    const s = briefSeeds(rankAds([base({ adId: "t", frequency: 5,
      costPerResultBefore: 10, traits: { hook: "offer" } }),
      base({ adId: "e" })]));
    expect(s).toEqual([]);
  });
});
