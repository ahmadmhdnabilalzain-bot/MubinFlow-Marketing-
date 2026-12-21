import { describe, expect, it } from "vitest";
import {
  adsConnectIn, adsPlatformOf, connectRequest, createZernio,
  postOutcome, postRequest, POSTING_ONLY,
  type Http, type Req,
} from "../src";

const IN = { platform: "instagram", profileId: "p1",
  redirectUrl: "https://app.example.test/done" };
const scopes = (r: Req) => new URL(r.url).searchParams.get("scopes");

describe("connect", () => {
  it("asks for posting rights only by default", () => {
    expect(POSTING_ONLY).toEqual(["posting"]);
    expect(scopes(connectRequest("k", IN))).toBe("posting");
  });
  it("adds an area only when it is named", () => {
    expect(scopes(connectRequest("k", { ...IN,
      areas: ["posting", "analytics"] }))).toBe("posting,analytics");
  });
  it("leaves scopes off for a platform that refuses them", () => {
    expect(scopes(connectRequest("k", { ...IN, platform: "snapchat" })))
      .toBe(null);
  });
  it("connects TikTok ads as tiktokads at /connect/tiktok/ads", () => {
    const c = adsConnectIn({ platform: "tiktok", profileId: "p1",
      redirectUrl: "https://app.test/back" });
    expect(c.platform).toBe("tiktokads");
    const r = connectRequest("k", c);
    expect(new URL(r.url).pathname).toBe("/v2/connect/tiktok/ads");
    expect(new URL(r.url).pathname).not.toContain("%2F");
    expect(scopes(r)).toBe(null);
    expect(adsConnectIn({ platform: "meta", profileId: "p1",
      redirectUrl: "https://app.test/back" }).platform).toBe("metaads");
  });
  it("reads a tiktokads account as TikTok ads, not posting", () => {
    const a = (platform: string, ads: boolean) => ({ accountId: "a",
      platform, username: "u", profileId: "p1", ads });
    expect(adsPlatformOf(a("tiktokads", true))).toBe("tiktok");
    expect(adsPlatformOf(a("tiktok", false))).toBeNull();
  });
  it("refuses a handoff without the welcome screen", () => {
    expect(() => connectRequest("k", { ...IN, handoff: true,
      welcome: false })).toThrow(/handoff/);
    expect(() => connectRequest("k", { ...IN, redirectUrl: "/x" }))
      .toThrow(/absolute/);
  });
});

describe("post", () => {
  const P = { content: "Fresh bread", idempotencyKey: "k-1",
    platforms: [{ platform: "instagram", accountId: "a1" }],
    scheduledFor: "2026-12-21T05:00:00Z" };
  it("sends the key and the bearer", () => {
    const r = postRequest("secret", P);
    expect(r.headers["idempotency-key"]).toBe("k-1");
    expect(r.headers.authorization).toBe("Bearer secret");
    expect(r.body).not.toContain("k-1");
  });
  it("refuses a post that would stay a draft", () => {
    const { scheduledFor: _s, ...bare } = P;
    expect(() => postRequest("k", bare)).toThrow(/draft/);
    expect(() => postRequest("k", { ...P, idempotencyKey: "" }))
      .toThrow(/idempotency/);
  });
  it("reads 207 as partial, never as posted", () => {
    expect(postOutcome(201, {})).toBe("posted");
    expect(postOutcome(200, {})).toBe("posted");
    expect(postOutcome(207, {})).toBe("partial");
    expect(postOutcome(503, {})).toBe("retry");
    expect(postOutcome(422, { error: { retryable: false } }))
      .toBe("refused");
  });
});

describe("client", () => {
  it("connects and posts through the seam", async () => {
    const seen: Req[] = [];
    const http: Http = async (r) => {
      seen.push(r);
      return r.method === "GET"
        ? { status: 200, body: { authUrl: "https://x.test/auth" } }
        : { status: 207, body: {} };
    };
    const z = createZernio({ apiKey: "k", http });
    expect(await z.connect(IN)).toBe("https://x.test/auth");
    const out = await z.post({ content: "a", idempotencyKey: "k",
      publishNow: true, mediaItems: [{ type: "image", url:
        "https://cdn.test/a.jpg" }],
      platforms: [{ platform: "instagram", accountId: "a" }] });
    expect(out.outcome).toBe("partial");
    expect(seen.every((r) => r.url.startsWith(
      "https://api.zernio.com/v2/"))).toBe(true);
  });
  it("fails a connect that gives no address", async () => {
    const z = createZernio({ apiKey: "k",
      http: async () => ({ status: 401, body: null }) });
    await expect(z.connect(IN)).rejects.toThrow(/connect failed/);
  });
});

import { fakeZernio as fakeZ } from "../src/fake";
import { createZernio as zClient } from "../src/client";
describe("a campaign's day of clicks and impressions", () => {
  it("is read whole, and a bad answer is not a figure", async () => {
    const f = fakeZ([]);
    const z = zClient({ apiKey: "k", http: f.http });
    f.campaigns.set("c1", { paused: false, spent: 0, body: {} });
    f.insights.set("c1", { clicks: 4, impressions: 900 });
    expect(await z.campaignInsights("c1", "2026-12-02")).toEqual({
      clicks: 4, impressions: 900 });
    f.insights.set("c1", { clicks: -1, impressions: 1.5 });
    await expect(z.campaignInsights("c1", "2026-12-02")).rejects.toThrow();
  });
});
