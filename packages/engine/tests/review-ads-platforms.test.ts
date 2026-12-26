// REVIEW: no list of ad platforms leaves one of the form's out:
// the rate table and the link names.
import { describe, expect, it } from "vitest";
import { ADS_PLATFORMS, MarketingPlatformId } from "@payroll/contract";
import { MARKETING_RATE_PLATFORMS }
  from "../src/marketing/rates-types";
import { MARKETING_UTM_ROUTES } from "../src/marketing/utm-lists";

describe("every ad platform of the form", () => {
  it.each(ADS_PLATFORMS)("%s is a platform of the product", (x) => {
    // YouTube is bought from a Google Ads account: google-ads is its
    // product, and boosts it
    expect(MarketingPlatformId.options)
      .toContain(x === "youtube" ? "google-ads" : `${x}-ads`);
  });
  it.each(ADS_PLATFORMS)("%s can have a rate and a paid link", (x) => {
    expect(MARKETING_RATE_PLATFORMS.some((p) => p === x
      || p.startsWith(`${x}-`))).toBe(true);
    expect(Object.values(MARKETING_UTM_ROUTES).some((r) => r.paid
      && r.source === (x === "meta" ? "facebook" : x))).toBe(true);
  });
});
