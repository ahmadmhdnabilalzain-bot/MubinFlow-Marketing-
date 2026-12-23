import { describe, expect, it } from "vitest";
import {
  adsConnectIn, adsPlatformOf, connectRequest, createZernio,
  postOutcome, postRequest, POSTING_ONLY,
  type Http, type Req,
} from "../src";

const IN = { platform: "instagram", profileId: "p1",
  redirectUrl: "https://app.example.test/done" };
const sent = (r: Req) => JSON.parse(r.body!) as Record<string, unknown>;
const scopes = (r: Req) => sent(r).scopes ?? null;

// Docs: `POST /v2/connections` (openapi-v2.yaml, read 2026-12-21)
describe("connect", () => {
  it("is POST /v2/connections with a JSON body, not v1's GET", () => {
    const r = connectRequest("k", IN);
    expect(r.method).toBe("POST");
    expect(new URL(r.url).pathname).toBe("/v2/connections");
    expect(sent(r)).toMatchObject({ platform: "instagram", profileId: "p1",
      redirectUrl: "https://app.example.test/done", welcome: true });
  });
  it("asks for posting rights only by default", () => {
    expect(POSTING_ONLY).toEqual(["posting"]);
    expect(scopes(connectRequest("k", IN))).toEqual(["posting"]);
  });
  it("adds an area only when it is named", () => {
    expect(scopes(connectRequest("k", { ...IN,
      areas: ["posting", "analytics"] }))).toEqual(["posting", "analytics"]);
  });
  it("leaves scopes off for a platform that refuses them", () => {
    expect(scopes(connectRequest("k", { ...IN, platform: "snapchat" })))
      .toBe(null);
  });
  it("connects TikTok ads as tiktokads, which takes no scopes", () => {
    const c = adsConnectIn({ platform: "tiktok", profileId: "p1",
      redirectUrl: "https://app.test/back" });
    expect(c.platform).toBe("tiktokads");
    const r = connectRequest("k", c);
    expect(sent(r).platform).toBe("tiktokads");
    expect(scopes(r)).toBe(null);
    expect(adsConnectIn({ platform: "meta", profileId: "p1",
      redirectUrl: "https://app.test/back" }).platform).toBe("metaads");
  });
  it("names every ads platform by its ads connection, sending no "
    + "scopes to any (strict inputs)", () => {
    for (const [p, z] of [["meta", "metaads"], ["tiktok", "tiktokads"],
      ["google", "googleads"], ["snapchat", "snapchatads"],
      ["linkedin", "linkedinads"], ["x", "xads"],
      ["pinterest", "pinterestads"]] as const) {
      const r = connectRequest("k", adsConnectIn({ platform: p,
        profileId: "p1", redirectUrl: "https://app.test/back" }));
      expect(sent(r).platform).toBe(z);
      expect(Object.keys(sent(r)).sort()).toEqual(["platform", "profileId",
        "redirectUrl", "welcome"]);
    }
  });
  it("reads a tiktokads account as TikTok ads, not posting", () => {
    const a = (platform: string, ads: boolean) => ({ accountId: "a",
      platform, username: "u", profileId: "p1", ads });
    expect(adsPlatformOf(a("tiktokads", true))).toBe("tiktok");
    expect(adsPlatformOf(a("xads", true))).toBe("x");
    expect(adsPlatformOf(a("tiktok", false))).toBeNull();
  });
  it("refuses what v2's connect has no field for, and a relative address",
    () => {
      expect(() => connectRequest("k", { ...IN, handoff: true }))
        .toThrow(/handoff/);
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
      return r.url.endsWith("/connections")
        ? { status: 201, body: { id: "c1", status: "awaiting_authorization",
          authUrl: "https://x.test/auth" } }
        : { status: 207, body: {} };
    };
    const z = createZernio({ apiKey: "k", http });
    expect(await z.connect(IN)).toBe("https://x.test/auth");
    const out = await z.post({ content: "a", idempotencyKey: "k",
      publishNow: true, approval: { at: "2026-12-20T09:00:00Z" },
      mediaItems: [{ type: "image", url:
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
