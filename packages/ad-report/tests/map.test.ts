import { describe, expect, it } from "vitest";
import {
  fromContractRows, fromGoogleDaily, fromMetaResults, fromMetaSpend,
} from "../src";

const row = (platform: "tiktok" | "snapchat" | "linkedin") => ({
  date: "2026-12-02", platform, campaignId: "c1", campaignName: "Eid",
  spend: 12.5, currency: "AED", impressions: 1000, clicks: 40,
  conversions: null });

describe("contract rows", () => {
  it.each(["tiktok", "snapchat", "linkedin"] as const)("%s", (p) => {
    const m = fromContractRows([row(p)]);
    expect(m.notRead).toEqual([]);
    expect(m.rows[0]).toMatchObject({ network: p, spend: 12.5,
      conversions: null, conversionValue: null, campaignName: "Eid" });
  });
  it("lists a row that is not valid, never as 0", () => {
    const m = fromContractRows([{ ...row("tiktok"), currency: "dh" }]);
    expect(m.rows).toEqual([]);
    expect(m.notRead[0]?.what).toContain("tiktok campaign c1");
  });
});

describe("meta", () => {
  it("spend entries, mapped and unmapped, carry money only", () => {
    const m = fromMetaSpend({
      spend: [{ platform: "meta-ads", campaign: "k1", day: "2026-12-02",
        reported: { value: "40.25", currency: "AED" } }],
      unmapped: [{ platform: "meta-ads", platformCampaign: "999",
        day: "2026-12-02", reported: { value: "3", currency: "AED" } }] });
    expect(m.rows.map((r) => r.campaignId)).toEqual(["k1", "999"]);
    expect(m.rows[0]).toMatchObject({ spend: 40.25, clicks: null,
      impressions: null, network: "meta" });
  });
  it("results keep 'not given' as null", () => {
    const m = fromMetaResults([
      { day: "2026-12-02", campaign: "7", spend: "10.5",
        impressions: "900", clicks: "not given" },
      { day: "2026-12-02", campaign: "8", spend: "not given" }], "AED");
    expect(m.rows).toHaveLength(1);
    expect(m.rows[0]).toMatchObject({ impressions: 900, clicks: null });
    expect(m.notRead).toHaveLength(1);
  });
});

describe("google", () => {
  it("daily items, with cost in major units", () => {
    const m = fromGoogleDaily([{ date: "2026-12-02", campaignId: "55",
      campaignName: "Search", currency: "AED", cost: 7.5,
      impressions: 300, clicks: 12, conversions: 2.4,
      conversionValue: 480 }]);
    expect(m.rows[0]).toMatchObject({ network: "google", spend: 7.5,
      conversions: 2, conversionValue: 480 });
  });
  it("refuses a row with no currency", () => {
    const m = fromGoogleDaily([{ date: "2026-12-02", campaignId: "55",
      currency: "", cost: 1 }]);
    expect(m.rows).toEqual([]);
    expect(m.notRead).toHaveLength(1);
  });
});
