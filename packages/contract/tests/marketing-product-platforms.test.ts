import { describe, expect, it } from "vitest";
import { MARKETING_SERVICES } from "../src/marketing-product";
import {
  MarketingAdPlatformId,
  MarketingPlatformId,
} from "../src/marketing-product-ids";
import {
  MARKETING_AD_SERVES,
  MARKETING_PLATFORM_KIND,
} from "../src/marketing-product-platforms";

const IDS = MarketingPlatformId.options;
const kindOf = (id: string) =>
  (MARKETING_PLATFORM_KIND as Record<string, string>)[id];

describe("platform kind", () => {
  it("names every platform id exactly once", () => {
    expect(Object.keys(MARKETING_PLATFORM_KIND).sort())
      .toEqual([...IDS].sort());
    expect(new Set(Object.keys(MARKETING_PLATFORM_KIND)).size)
      .toBe(IDS.length);
  });
  it("gives only the three kinds", () => {
    for (const id of IDS) {
      expect(["publishing", "advertising", "measurement"])
        .toContain(kindOf(id));
    }
  });
  it("makes the ids ending in -ads advertising, and only those", () => {
    for (const id of IDS) {
      expect(kindOf(id) === "advertising").toBe(id.endsWith("-ads"));
    }
  });
  it("makes the ten posting places publishing", () => {
    const publishing = IDS.filter((i) => kindOf(i) === "publishing");
    expect(publishing.sort()).toEqual(["facebook", "google-business-profile",
      "instagram", "linkedin", "pinterest", "snapchat", "threads", "tiktok",
      "x", "youtube"]);
  });
  it("makes the three measurement places measurement", () => {
    const m = IDS.filter((i) => kindOf(i) === "measurement");
    expect(m.sort()).toEqual(["google-analytics", "search-console",
      "tag-manager"]);
  });
  it("holds the same ads as the advertising ids", () => {
    expect(MarketingAdPlatformId.options.sort()).toEqual(
      IDS.filter((i) => kindOf(i) === "advertising").sort());
  });
});

describe("what an advertising platform serves", () => {
  const known = new Set(MARKETING_SERVICES.map((s) => s.id as string));
  const ads = Object.keys(MARKETING_AD_SERVES);
  it("names every advertising platform exactly once, and no other", () => {
    expect(ads.sort()).toEqual([...MarketingAdPlatformId.options].sort());
  });
  it("serves a service that the data knows", () => {
    for (const a of ads) {
      const s = (MARKETING_AD_SERVES as Record<string, any>)[a].service;
      expect(known.has(s)).toBe(true);
    }
  });
  it("serves a paid service the data lists under paid", () => {
    for (const a of ads) {
      const s = (MARKETING_AD_SERVES as Record<string, any>)[a].service;
      const row = MARKETING_SERVICES.find((x) => x.id === s) as any;
      expect(row.partOf).toBe("paid");
    }
  });
  it("makes google-ads serve paid search and the others paid social", () => {
    for (const a of ads) {
      const s = (MARKETING_AD_SERVES as Record<string, any>)[a].service;
      expect(s).toBe(a === "google-ads" ? "paid-search" : "paid-social");
    }
  });
  it("boosts only posts of publishing platforms", () => {
    for (const a of ads) {
      const b = (MARKETING_AD_SERVES as Record<string, any>)[a].boosts;
      // we post nothing on Reddit, so its ads have nothing to boost
      expect(b.length > 0).toBe(a !== "reddit-ads");
      for (const p of b) expect(kindOf(p)).toBe("publishing");
      expect(new Set(b).size).toBe(b.length);
    }
  });
  it("boosts posts from the same family of platform", () => {
    const a = MARKETING_AD_SERVES;
    expect(a["meta-ads"].boosts).toEqual(["instagram", "facebook"]);
    expect(a["tiktok-ads"].boosts).toEqual(["tiktok"]);
    expect(a["linkedin-ads"].boosts).toEqual(["linkedin"]);
    expect(a["snapchat-ads"].boosts).toEqual(["snapchat"]);
    expect(a["x-ads"].boosts).toEqual(["x"]);
    expect(a["reddit-ads"].boosts).toEqual([]);
  });
  it("fails on a service id the data does not know", () => {
    expect(known.has("paid-telepathy")).toBe(false);
  });
});
