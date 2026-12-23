// FIX-ADS-DECISIONS h: the ads connects, as docs.zernio.com/v2 shows
// them (`POST /v2/connections`, read 2026-12-21): Google ads as `googleads`,
// Meta ads as `metaads`, TikTok ads as `tiktokads`; no scopes sent.
import { describe, expect, it } from "vitest";
import {
  adsConnectIn, adsPlatformOf, connectRequest, ZERNIO_API,
} from "../src";

const IN = { profileId: "p1", redirectUrl: "https://app.test/back" };
const path = (p: string) => new URL(connectRequest("k",
  adsConnectIn({ platform: p, ...IN })).url).pathname;
const sent = (p: string) => JSON.parse(connectRequest("k",
  adsConnectIn({ platform: p, ...IN })).body!) as Record<string, unknown>;

// Docs: `POST /v2/connections` (openapi-v2.yaml, read 2026-12-21)
describe("ads connect", () => {
  it("sends Google ads as googleads, no scopes", () => {
    expect(path("google")).toBe("/v2/connections");
    expect(sent("google")).toMatchObject({ platform: "googleads" });
    expect(sent("google").scopes).toBeUndefined();
  });
  it("sends Meta ads as metaads: the ads connection asks for the ads "
    + "rights itself, so no scopes are sent (strict inputs)", () => {
    expect(path("meta")).toBe("/v2/connections");
    expect(sent("meta")).toMatchObject({ platform: "metaads" });
    expect(sent("meta").scopes).toBeUndefined();
  });
  it("the ads accounts read back under their form names", () => {
    const a = (platform: string) => ({ accountId: "a", platform,
      username: "u", profileId: "p1", ads: true });
    expect(adsPlatformOf(a("googleads"))).toBe("google");
    expect(adsPlatformOf(a("metaads"))).toBe("meta");
  });
  it("keeps the documented v2 base", () => {
    expect(ZERNIO_API).toBe("https://api.zernio.com/v2");
  });
});
