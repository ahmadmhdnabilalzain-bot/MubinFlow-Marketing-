// FIX-ADS-DECISIONS h: the ads connect paths, as docs.zernio.com
// shows them (read 2026-12-20, tools/render-text.mjs): Google ads at
// /connect/googleads/ads, Meta ads at /connect/facebook/ads, Instagram
// ads at /connect/instagram/ads, as TikTok ads at /connect/tiktok/ads.
import { describe, expect, it } from "vitest";
import {
  adsConnectIn, adsPlatformOf, connectRequest, ZERNIO_API,
} from "../src";

const IN = { profileId: "p1", redirectUrl: "https://app.test/back" };
const path = (p: string) => new URL(connectRequest("k",
  adsConnectIn({ platform: p, ...IN })).url).pathname;
const q = (p: string) => new URL(connectRequest("k",
  adsConnectIn({ platform: p, ...IN })).url).searchParams;

describe("ads connect paths", () => {
  it("sends Google ads to /connect/googleads/ads, no scopes", () => {
    expect(path("google")).toBe("/v2/connect/googleads/ads");
    expect(q("google").get("scopes")).toBeNull();
  });
  it("sends Meta ads to /connect/facebook/ads, with the ads rights", () => {
    expect(path("meta")).toBe("/v2/connect/facebook/ads");
    expect(q("meta").get("scopes")).toBe("ads,comments,messaging");
  });
  it("sends Instagram ads to /connect/instagram/ads", () => {
    const r = connectRequest("k", { platform: "instagramads", ...IN,
      areas: ["ads"] });
    expect(new URL(r.url).pathname).toBe("/v2/connect/instagram/ads");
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
