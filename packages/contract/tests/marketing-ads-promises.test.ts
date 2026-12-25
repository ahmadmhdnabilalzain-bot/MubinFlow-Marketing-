// The ads form offers only what an order can deliver.
import { describe, expect, it } from "vitest";
import { ADS_GOALS, MarketingAdsForm, MarketingAdsFormInput,
  marketingAdsFormFields } from "../src";

const posted = (more: Record<string, string>) => {
  const f: Record<string, string> = { platform: "tiktok", goal: "visits",
    emirate: "dubai", language: "english", budget: "6000", ...more };
  return marketingAdsFormFields({ get: (k) => f[k] ?? null,
    getAll: (k) => f[k] ? [f[k]] : [] }) as Record<string, unknown>;
};

describe("the ads form", () => {
  it("offers no goal that no platform can run", () => {
    expect(ADS_GOALS).not.toContain("installs");
  });
  it("asks for no package: nothing reads one and none is sold", () => {
    expect(posted({ tier: "grow" })).not.toHaveProperty("tier");
    expect(MarketingAdsFormInput.shape).not.toHaveProperty("tier");
  });
  it("still reads a form saved with a package", () => {
    const old = { order: "o", client: "c",
      savedAt: "2026-12-01T00:00:00Z",
      platforms: [{ platform: "tiktok", adAccount: null }], goal: "visits",
      emirates: ["dubai"], languages: ["english"],
      adBudget: { monthlyAed: 6000, paidTo: "platforms" },
      package: { tier: "grow", price: null } };
    expect(MarketingAdsForm.safeParse(old).success).toBe(true);
    const { package: _, ...now } = old;
    expect(MarketingAdsForm.safeParse(now).success).toBe(true);
  });
});
