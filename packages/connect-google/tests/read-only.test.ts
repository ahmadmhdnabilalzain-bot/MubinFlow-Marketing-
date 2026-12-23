import { describe, expect, it } from "vitest";
import { adsNotRead, adsNotWrite, notRead } from "../src";

describe("only reads are ever sent", () => {
  it("allows the fixed read addresses", () => {
    expect(notRead("GET", "https://tagmanager.googleapis.com/"
      + "tagmanager/v2/accounts")).toBeNull();
    expect(notRead("POST", "https://analyticsdata.googleapis.com/"
      + "v1beta/properties/1:runReport")).toBeNull();
    expect(notRead("POST", "https://www.googleapis.com/webmasters/v3/"
      + "sites/sc-domain%3Aa.test/searchAnalytics/query")).toBeNull();
  });
  it("refuses writes, other hosts and other schemes", () => {
    for (const [m, u] of [
      ["POST", "https://tagmanager.googleapis.com/tagmanager/v2/"
        + "accounts/1/containers/2/workspaces/3/tags"],
      ["POST", "https://analyticsdata.googleapis.com/v1beta/properties/"
        + "1:createAudienceExport"],
      ["POST", "https://www.googleapis.com/webmasters/v3/sites/x/"
        + "sitemaps"],
      ["GET", "https://evil.test/"], ["GET", "http://tagmanager."
        + "googleapis.com/"], ["GET", "not an address"]] as const) {
      expect(notRead(m, u)).not.toBeNull();
    }
  });
  it("keeps the Ads reader to searches; one writer door exists", () => {
    const A = "https://googleads.googleapis.com/v26/customers/1234567890";
    expect(adsNotRead("POST", `${A}/googleAds:search`)).toBeNull();
    expect(adsNotRead("POST", `${A}/googleAds:mutate`)).not.toBeNull();
    expect(adsNotWrite("POST", `${A}/googleAds:mutate`)).toBeNull();
    for (const [m, u] of [["POST", `${A}/googleAds:search`],
      ["POST", `${A}/campaigns:mutate`], ["GET", `${A}/googleAds:mutate`],
      ["POST", `${A}/googleAds:mutate?x=1`],
      ["POST", "https://evil.test/v26/customers/1/googleAds:mutate"],
      ["POST", "http://googleads.googleapis.com/v26/customers/1/"
        + "googleAds:mutate"]] as const) {
      expect(adsNotWrite(m, u)).not.toBeNull();
    }
  });
});
