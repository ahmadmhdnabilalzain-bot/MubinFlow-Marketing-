// Review of cm-ss-winners (cap-social): faults pinned by tests that
// failed before the fix.
import { describe, expect, it } from "vitest";
import { briefSeeds, rankAds, readCreativeRows, type CreativeRow }
  from "../src";

const base = (o: Partial<CreativeRow>): CreativeRow => ({ adId: "x",
  network: "meta", variantId: null, traits: {}, spend: 100,
  currency: "AED", impressions: 5000, clicks: 100, conversions: 5,
  frequency: 1, ...o });

describe("an impossible row cannot win", () => {
  it("more clicks than impressions is listed, not ranked first", () => {
    const r = readCreativeRows([base({ adId: "good" }),
      base({ adId: "bad", impressions: 2000, clicks: 3000 })]);
    expect(r.rows.map((x) => x.adId)).toEqual(["good"]);
    expect(r.notRead[0]!.why).toMatch(/clicks/);
  });
});

describe("briefSeeds", () => {
  it("one set of traits is one seed, whatever order its keys came in", () => {
    const a = base({ adId: "a", traits: { hook: "proof", cta: "book" },
      clicks: 300 });
    const b = base({ adId: "b", clicks: 290, traits: {} });
    b.traits = { cta: "book", hook: "proof" };
    const seeds = briefSeeds(rankAds([a, b]), 3);
    expect(seeds).toHaveLength(1);
  });
});
