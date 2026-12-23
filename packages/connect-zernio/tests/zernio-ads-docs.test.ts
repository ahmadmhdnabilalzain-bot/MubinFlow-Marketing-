// The ads calls against the examples of docs.zernio.com (v2), recorded
// on 2026-12-21 from https://zernio.com/openapi-v2.yaml: the job
// examples are the docs' own words; the metrics row is the docs' example
// with the `daily` point their schema names added.
import { describe, expect, it } from "vitest";
import {
  boostedCampaign, campaignMetricsRequest, campaignRequest, createZernio,
  fakeZernio, pauseRequest, pausedOk, readAccountTotals, readCampaignDay,
  adAccountsRequest, readAccounts, readAdAccounts, readJob,
  analyticsRequest, postOutcome, postRequest, presignRequest, readPresign,
  readTotals, setSlotsRequest, statusPlatformOf,
  ZERNIO_API, type CampaignApproval, type CampaignPlan,
} from "../src";

const DOC_JOB_BOOST = { id: "job_6650f6a7b8c9d0e1f2a3b4c5", type: "ad_boost",
  status: "queued", progress: { done: 0, total: 1 }, result: null,
  errors: [] };
const DOC_JOB_PAUSE = { id: "job_6650b2c3d4e5f6a7b8c9d0e5", type:
  "campaign_bulk_status", status: "queued", progress: { done: 0,
    total: 2 }, result: null, errors: [] };
const DOC_METRICS = { data: [{ platform: "facebook", adAccountId:
  "6650a0f1c2d3e4f5a6b7c8d9", platformAdAccountId: "act_1234567890",
campaignId: "120210000000000001", name: "Spring sale", currency: "AED",
metrics: { spend: 412.35, impressions: 98210, clicks: 1840, ctr: 1.87 },
daily: [{ date: "2026-11-02", spend: 20.5, impressions: 4100, clicks: 90 }],
lastSyncedAt: "2026-12-04T09:45:00.000Z" }],
pagination: { nextCursor: null, hasMore: false } };

const PLAN: CampaignPlan = { id: "c1", adAccountId: "ad1", objective:
  "traffic", postId: "p1", dailyAed: 50, days: 4, startDate: "2026-12-02",
sendsTo: "https://x.example/" };
const APPROVAL: CampaignApproval = { campaignId: "c1", adAccountId: "ad1",
  dailyAed: 50, totalAed: 200, by: "Sara", at: "2026-12-01T10:00:00Z",
how: "client-signed-in" };
const LINKED = [{ platform: "facebook", accountId: "ad1", ads: true,
  username: "x" }] as never;

describe("the docs' job answers are read", () => {
  it("reads a queued boost job and a status-change job", () => {
    expect(readJob(DOC_JOB_BOOST)?.status).toBe("queued");
    expect(readJob(DOC_JOB_PAUSE)?.id).toBe("job_6650b2c3d4e5f6a7b8c9d0e5");
    expect(readJob({ id: "x", status: "nonsense" })).toBeNull();
  });
  it("finds the campaign a boost made, and a pause that worked", () => {
    const done = { ...DOC_JOB_BOOST, status: "succeeded", result: {
      platformCampaignId: "120210000000000001" } };
    expect(boostedCampaign(readJob(done)!)).toBe("120210000000000001");
    const paused = { ...DOC_JOB_PAUSE, status: "succeeded", result: {
      totals: { updated: 1, skipped: 0, failed: 0 }, results: [{
        platformCampaignId: "1", platform: "facebook", updated: 1,
        skipped: 0 }] } };
    expect(pausedOk(readJob(paused)!)).toBe(true);
    paused.result.results[0]!.updated = 0;
    expect(pausedOk(readJob(paused)!)).toBe(false);
  });
});

describe("the requests are the docs' requests", () => {
  it("boost: POST /v2/ad-accounts/{id}/boosts, daily budget in AED, key",
    () => {
      const r = campaignRequest("k", PLAN, APPROVAL, LINKED);
      expect(r.url).toBe(`${ZERNIO_API}/ad-accounts/ad1/boosts`);
      expect(r.headers["idempotency-key"]).toBe("campaign:c1");
      const b = JSON.parse(r.body!);
      expect(b).toMatchObject({ goal: "traffic", currency: "AED",
        budget: { amount: 50, type: "daily" },
        schedule: { startDate: "2026-12-02", endDate: "2026-12-05" } });
      expect(typeof b.name).toBe("string");
    });
  it("pause: POST /v2/campaigns/status-changes with the platform", () => {
    const r = pauseRequest("k", "123", "tiktok", "i1");
    expect(r.url).toBe(`${ZERNIO_API}/campaigns/status-changes`);
    expect(JSON.parse(r.body!)).toEqual({ status: "paused", campaigns: [
      { platformCampaignId: "123", platform: "tiktok" }] });
    expect(r.headers["idempotency-key"]).toBe("paused:123:i1");
  });
  it("metrics: GET /v2/metrics/campaigns for one day, by day", () => {
    const u = new URL(campaignMetricsRequest("k", "123", "2026-11-02",
      "2026-11-02").url);
    expect(u.pathname).toBe("/v2/metrics/campaigns");
    expect(u.searchParams.get("campaignId")).toBe("123");
    expect(u.searchParams.get("granularity")).toBe("day");
    expect(u.searchParams.get("metrics")).toContain("spend");
  });
});

describe("the docs' metrics answer is read as dirhams, never guessed", () => {
  const id = "120210000000000001";
  it("reads the day, and a day with no row is no delivery", () => {
    expect(readCampaignDay(DOC_METRICS, id, "2026-11-02")).toEqual({
      spentAed: 20.5, results: 0, clicks: 90, impressions: 4100 });
    expect(readCampaignDay(DOC_METRICS, id, "2026-11-03")).toEqual({
      spentAed: 0, results: 0, clicks: 0, impressions: 0 });
  });
  it("refuses another currency, an unknown campaign, a bad figure", () => {
    expect(readCampaignDay({ data: [{ ...DOC_METRICS.data[0]!, currency:
      "USD" }] }, id, "2026-11-02")).toBeNull();
    expect(readCampaignDay(DOC_METRICS, "other", "2026-11-02")).toBeNull();
    const bad = { data: [{ ...DOC_METRICS.data[0]!, daily: [{ date:
      "2026-11-02", spend: -1, clicks: 1.5 }] }] };
    expect(readCampaignDay(bad, id, "2026-11-02")).toBeNull();
  });
  it("sums the account's days, and refuses a non-AED row", () => {
    const rows = { daily: [{ date: "2026-11-01", currency: "AED", spend: 10,
      reach: 100, clicks: 3, conversions: 1 }, { date: "2026-11-02",
      currency: "AED", spend: 5.5, reach: 50, clicks: 2 }] };
    expect(readAccountTotals(rows)).toEqual({ spendAed: 15.5, reach: 150,
      clicks: 5, results: 1 });
    expect(readAccountTotals({ daily: [{ currency: "USD", spend: 1 }] }))
      .toBeNull();
  });
});

describe("the client follows the jobs on the fake", () => {
  const z = (f = fakeZernio([])) => ({ f, z: createZernio({ apiKey: "k",
    http: f.http, wait: async () => {} }) });
  it("starts a campaign, reads a day, pauses it", async () => {
    const { f, z: c } = z();
    const id = await c.startCampaign(PLAN, APPROVAL, LINKED);
    expect(id).toBe("camp-1");
    f.campaigns.get(id)!.spent = 40;
    f.insights.set(id, { clicks: 5, impressions: 900 });
    expect(await c.campaignSpend(id, "2026-12-03")).toEqual({
      spentAed: 40, results: 0 });
    expect(await c.campaignInsights(id, "2026-12-03")).toEqual({
      clicks: 5, impressions: 900 });
    expect(await c.pauseCampaign(id, "facebook")).toBe(true);
    expect(f.campaigns.get(id)!.paused).toBe(true);
    expect(await c.pauseCampaign(id, "facebook")).toBe(true); // already paused
  });
  it("refuses a day priced in another currency", async () => {
    const { f, z: c } = z();
    const id = await c.startCampaign(PLAN, APPROVAL, LINKED);
    f.currency.v = "USD";
    await expect(c.campaignSpend(id, "2026-12-03")).rejects
      .toThrow(/campaign figures failed/);
  });
  it("a pause of a campaign that is not there is not a pause", async () => {
    expect(await z().z.pauseCampaign("nope", "facebook")).toBe(false);
  });
  it("account totals through the fake", async () => {
    const { f, z: c } = z();
    f.accountRows.set("acct", [{ date: "2026-11-01", currency: "AED",
      spend: 7, reach: 70, clicks: 2, conversions: 0 }]);
    expect(await c.accountTotals("acct", "facebook", "2026-11-01",
      "2026-11-30")).toEqual({ spendAed: 7, reach: 70, clicks: 2,
      results: 0 });
  });
});

describe("the whole spend so far", () => {
  it("is read in dirhams from the total row", async () => {
    const f = fakeZernio([]);
    const c = createZernio({ apiKey: "k", http: f.http,
      wait: async () => {} });
    const id = await c.startCampaign(PLAN, APPROVAL, LINKED);
    f.campaigns.get(id)!.spent = 123.5;
    expect(await c.campaignSpend(id)).toEqual({ spentAed: 123.5,
      results: 0 });
    f.currency.v = "USD";
    await expect(c.campaignSpend(id)).rejects.toThrow(/spend failed/);
  });
});

describe("the platform a campaign is paused on", () => {
  it("is the connection's, never a default", () => {
    expect(statusPlatformOf("metaads")).toBe("facebook");
    expect(statusPlatformOf("tiktokads")).toBe("tiktok");
    expect(statusPlatformOf("googleads")).toBe("google");
    expect(statusPlatformOf("instagramads")).toBe("instagram");
    expect(statusPlatformOf("x")).toBe("twitter");
    expect(statusPlatformOf("bluesky")).toBeNull();
  });
});

// docs.zernio.com/v2, `GET /v2/ad-accounts` example (openapi-v2.yaml)
const DOC_AD_ACCOUNTS = { data: [{ id: "6650a0f1c2d3e4f5a6b7c8d9",
  platform: "facebook", platformAdAccountId: "act_1234567890",
  name: "Acme Store Ads", currency: "USD", timezone: "America/New_York",
  businessName: "Acme Inc", status: "ACTIVE", lastDiscoveredAt:
  "2026-12-03T08:00:00.000Z", hourlyMetrics: false }],
pagination: { nextCursor: null, hasMore: false },
meta: { stale: false, staleSince: null } };
// `GET /v2/accounts` example row (same file)
const DOC_ACCOUNTS = { data: [{ id: "64e1f0a9e2b5af0012ab34cd", platform:
  "twitter", profileId: "64f0a1b2c3d4e5f6a7b8c9d0", platformUserId:
  "1234567890", username: "acme", displayName: "Acme", status: "connected",
isActive: true }], pagination: { nextCursor: null, hasMore: false } };

describe("the ad account behind a linked account", () => {
  it("reads the docs' ad-accounts answer: the Zernio id and the act_ id",
    () => {
      expect(readAdAccounts(DOC_AD_ACCOUNTS)).toEqual([{
        id: "6650a0f1c2d3e4f5a6b7c8d9", platform: "facebook",
        platformAdAccountId: "act_1234567890", currency: "USD" }]);
      expect(readAdAccounts({ data: [{ id: "x" }] })).toEqual([]);
      const u = new URL(adAccountsRequest("k", { profileId: "p1",
        platform: "facebook" }).url);
      expect(u.pathname).toBe("/v2/ad-accounts");
      expect(u.searchParams.get("profileId")).toBe("p1");
    });
  it("reads the docs' accounts answer, which is `data`, not `accounts`",
    () => {
      expect(readAccounts(DOC_ACCOUNTS)).toMatchObject([{ accountId:
        "64e1f0a9e2b5af0012ab34cd", username: "acme", profileId:
        "64f0a1b2c3d4e5f6a7b8c9d0" }]);
    });
  it("asks the fake for a profile's ad accounts", async () => {
    const f = fakeZernio([]);
    f.adAccountList.set("p1", DOC_AD_ACCOUNTS.data);
    const c = createZernio({ apiKey: "k", http: f.http });
    expect((await c.adAccounts("p1", "facebook"))[0]!.id).toBe(
      "6650a0f1c2d3e4f5a6b7c8d9");
    expect(await c.adAccounts("p1", "tiktok")).toEqual([]);
  });
});

// docs.zernio.com/v2: `POST /v2/media/uploads` example answer, and
// `POST /v2/profiles/{profileId}/queues` (openapi-v2.yaml, 2026-12-21)
describe("the media and queue calls are v2's", () => {
  it("reads the docs' media upload answer", () => {
    expect(readPresign({ id: "dGVtcC8xNzY0ODQ1MjAwMDAwX2FiYzEyM19sYXVuY2gubXA0",
      uploadUrl: "https://uploads.example.com/temp/1764845200000_abc123"
        + "_launch.mp4?X-Amz-Signature=abc123", url: "https://media.zernio"
        + ".com/temp/1764845200000_abc123_launch.mp4", expiresIn: 3600 }))
      .toMatchObject({ publicUrl: expect.stringContaining("media.zernio"),
        uploadUrl: expect.stringContaining("uploads.example.com") });
    const r = presignRequest("k", { name: "a.jpg", contentType:
      "image/jpeg", bytes: new Uint8Array(3) });
    expect(new URL(r.url).pathname).toBe("/v2/media/uploads");
    expect(JSON.parse(r.body!)).toEqual({ filename: "a.jpg",
      contentType: "image/jpeg", size: 3 });
  });
  it("sets the queue under the profile, with name, timezone, slots", () => {
    const r = setSlotsRequest("k", { profileId: "p1", name: "Evening",
      slots: [{ dayOfWeek: 1, time: "18:00" }] });
    expect(new URL(r.url).pathname).toBe("/v2/profiles/p1/queues");
    expect(JSON.parse(r.body!)).toEqual({ name: "Evening", timezone:
      "Asia/Dubai", slots: [{ dayOfWeek: 1, time: "18:00" }] });
  });
});

// docs.zernio.com/v2 `POST /v2/posts` request example (openapi-v2.yaml,
// read 2026-12-21), and its strict destination keys
describe("a post is v2's: strict destinations, options inside them", () => {
  const ALLOWED = ["platform", "accountId", "customContent", "customMedia",
    "scheduledFor", "platformOptions"];
  const DOC = { content: "We just launched!", mediaItems: [{ type: "image",
    url: "https://cdn.example.com/launch.jpg" }], platforms: [
    { platform: "twitter", accountId: "64e1f0a9e2b5af0012ab34cd" },
    { platform: "instagram", accountId: "64e1f0a9e2b5af0012ab34ce",
      customContent: "We just launched! Link in bio.", platformOptions: {
        firstComment: "#launch #startup" } }],
  scheduledFor: "2026-12-10T09:00:00-05:00" };
  it("keeps the docs' own example as it is", () => {
    const r = postRequest("k", { ...DOC, idempotencyKey: "k1" } as never);
    expect(new URL(r.url).pathname).toBe("/v2/posts");
    const b = JSON.parse(r.body!);
    expect(b.platforms[0]).toEqual(DOC.platforms[0]);
    expect(b.platforms[1].platformOptions).toEqual({
      firstComment: "#launch #startup" });
    expect(b.scheduledFor).toBe(DOC.scheduledFor);
  });
  it("sends no key a destination or the body does not have", () => {
    const r = postRequest("k", { content: "x", idempotencyKey: "k1",
      alsoStory: true, aiGenerated: true, publishNow: true,
      mediaItems: [{ type: "image", url: "https://cdn.test/a.jpg" }],
      tiktokSettings: { content_preview_confirmed: true,
        express_consent_given: true, privacy_level: "PUBLIC_TO_EVERYONE",
        allow_comment: true, allow_duet: false, allow_stitch: false },
      platforms: [{ platform: "instagram", accountId: "a" },
        { platform: "tiktok", accountId: "t" }] });
    const b = JSON.parse(r.body!);
    for (const d of b.platforms) {
      expect(Object.keys(d).filter((k) => !ALLOWED.includes(k))).toEqual([]);
    }
    expect(Object.keys(b)).not.toEqual(expect.arrayContaining([
      "idempotencyKey", "aiGenerated", "alsoStory", "tiktokSettings"]));
    const tt = b.platforms.find((d: { platform: string }) =>
      d.platform === "tiktok");
    expect(tt.platformOptions).toEqual({ videoMadeWithAi: true,
      contentPreviewConfirmed: true, expressConsentGiven: true,
      privacyLevel: "PUBLIC_TO_EVERYONE", allowComment: true,
      allowDuet: false, allowStitch: false });
  });
  it("a dry run is /posts/validations; 202 is a post accepted", () => {
    const r = postRequest("k", { ...DOC, idempotencyKey: "k1",
      dryRun: true } as never);
    expect(new URL(r.url).pathname).toBe("/v2/posts/validations");
    expect(postOutcome(201, {})).toBe("posted");
    expect(postOutcome(202, {})).toBe("posted");
    expect(postOutcome(400, { error: { retryable: false } })).toBe(
      "refused");
  });
});

// docs.zernio.com/v2 `GET /v2/metrics/accounts` example row
describe("the account figures are v2's `metrics/accounts`", () => {
  it("reads the docs' row, a null metric as nothing", () => {
    const doc = { data: [{ date: "2026-11-01", accountId:
      "64e1f0a9e2b5af0012ab34ce", platform: "instagram", profileId: "p",
    username: "acme.store", metrics: { followers: 4210, impressions: 52340,
      engagement: 2402, postCount: 22, reach: null, clicks: 9 } }],
    pagination: { nextCursor: null, hasMore: false } };
    expect(readTotals(doc)).toEqual({ posts: 22, reach: 0, impressions:
      52340, engagements: 2402, clicks: 9, followers: 4210 });
    const u = new URL(analyticsRequest("k", { profileId: "p", from:
      "2026-11-01", to: "2026-11-30" }).url);
    expect(u.pathname).toBe("/v2/metrics/accounts");
    expect(u.searchParams.get("granularity")).toBe("total");
  });
});
