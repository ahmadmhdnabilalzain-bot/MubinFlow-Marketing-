import { describe, expect, it } from "vitest";
import { notRead } from "../src";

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
});
