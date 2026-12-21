// The ads calls against the examples of docs.zernio.com (v2), recorded
// on 2026-12-21 from https://zernio.com/openapi-v2.yaml: the job
// examples are the docs' own words; the metrics row is the docs' example
// with the `daily` point their schema names added.
import { describe, expect, it } from "vitest";
import {
  boostedCampaign, campaignMetricsRequest, campaignRequest, createZernio,
  fakeZernio, pauseRequest, pausedOk, readAccountTotals, readCampaignDay,
  readJob, ZERNIO_API, type CampaignApproval, type CampaignPlan,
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
    const r = pauseRequest("k", "123", "tiktok");
    expect(r.url).toBe(`${ZERNIO_API}/campaigns/status-changes`);
    expect(JSON.parse(r.body!)).toEqual({ status: "paused", campaigns: [
      { platformCampaignId: "123", platform: "tiktok" }] });
    expect(r.headers["idempotency-key"]).toBe("pause:123");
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
    expect(await c.pauseCampaign(id)).toBe(true);
    expect(f.campaigns.get(id)!.paused).toBe(true);
    expect(await c.pauseCampaign(id)).toBe(true); // already paused
  });
  it("refuses a day priced in another currency", async () => {
    const { f, z: c } = z();
    const id = await c.startCampaign(PLAN, APPROVAL, LINKED);
    f.currency.v = "USD";
    await expect(c.campaignSpend(id, "2026-12-03")).rejects.toThrow();
  });
  it("a pause of a campaign that is not there is not a pause", async () => {
    expect(await z().z.pauseCampaign("nope")).toBe(false);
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
    await expect(c.campaignSpend(id)).rejects.toThrow();
  });
});
