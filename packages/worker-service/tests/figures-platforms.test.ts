// Each connector's own scripted answer, read by the figures jobs as it
// is: no platform fails for its shape; a figure it cannot give is "not
// given" with a reason, never 0 and never made up; a platform that
// gives only totals gives a day by the difference of two readings.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { figuresJobs } from "../src";
import * as GBP from "../../connect-gbp/tests/kit";
import * as IG from "../../connect-meta/tests/kit";
import * as LI from "../../connect-linkedin/tests/kit";
import * as SN from "../../connect-snapchat/tests/kit";
import * as TT from "../../connect-tiktok/tests/kit";
import * as XX from "../../connect-x/tests/kit";
import * as YT from "../../connect-youtube/tests/kit";

const C = "demo-bakery";
const NOW = "2026-12-07T06:00:00.000Z";
const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xd00000 + n).toString(16).padStart(12, "0")}`;
type Read = Parameters<typeof figuresJobs>[0]["read"];

function jobs(read: unknown) {
  const store = marketingMemoryStore();
  return { store, j: figuresJobs({ store, read: read as Read,
    now: async () => NOW }) };
}

async function post(store: any, n: number, platform: string, id: string,
  at: string) {
  const r = await store.create(C, "post", { id: uid(n), client: C, platform,
    kind: "short-video", builtFrom: [{ artifact: "content-calendar",
      version: 1 }], media: ["media/a.mp4"], words: "hello there",
    dueAt: at, publishedAt: at, state: "public", platformPostId: id,
    platformFields: {} });
  expect(r.ok).toBe(true);
  return uid(n);
}

const given = (v: unknown) => typeof v === "number";
const notGiven = (v: unknown) => typeof v === "object" && v !== null
  && typeof (v as any).notGiven === "string"
  && (v as any).notGiven.length > 5;

async function day(store: any, platform: string, d: string) {
  const g = await store.get(C, "daily-reading", `${platform}/${d}`);
  expect(g.ok).toBe(true);
  return g.record;
}
async function postAt(store: any, id: string, mark = "72h") {
  const g = await store.get(C, "post-reading", `${id}/${mark}`);
  expect(g.ok).toBe(true);
  return g.record;
}

describe("Instagram (days and posts)", () => {
  const q = (u: URL, k: string) => u.searchParams.get(k) ?? "";
  const insights = (u: URL) => {
    const d = new Date(Number(q(u, "since")) * 1000).getUTCDate();
    return IG.json(200, { data: q(u, "metric").split(",").map((name) => ({
      name, period: "day", total_value: { value: name === "views" && d === 2
        ? 0 : d * 10 } })) });
  };
  const routes = [...IG.healthy(), IG.on("2001/insights", insights),
    IG.on("2001/media", () => IG.json(200, { data: [{ id: "3001",
      media_type: "VIDEO", media_product_type: "REELS",
      timestamp: "2026-12-02T10:00:00+0000", permalink: "https://x/m1",
      like_count: 5, comments_count: 1 }] })),
    IG.on(/^300\d\/insights$/, (u) => IG.json(200, { data: q(u, "metric")
      .split(",").filter((n) => n !== "saved").map((name) => ({ name,
        period: "lifetime", values: [{ value: 3 }] })) }))];
  it("reads a day and a post as the connector gives them", async () => {
    const r = IG.rig(routes);
    await IG.link(r);
    const { store, j } = jobs((c: string, i: unknown) =>
      r.connector.read(c, i as never));
    expect((await j.readDay(C, "instagram", "2026-12-02")).ok).toBe(true);
    const d = (await day(store, "instagram", "2026-12-02")).figures;
    expect(d.reach).toBe(20);
    expect(d.views).toBe(0); // a zero the platform gave stays a zero
    expect(d.interactions).toBe(20);
    expect(d.linkTaps).toBe(20);
    expect(notGiven(d.profileVisits)).toBe(true);
    expect(notGiven(d.followers)).toBe(true);
    const id = await post(store, 1, "instagram", "3001",
      "2026-12-02T10:00:00.000Z");
    expect((await j.readPost(C, id, "72h")).ok).toBe(true);
    const p = (await postAt(store, id)).figures;
    expect(p).toMatchObject({ reach: 3, views: 3, likes: 3 });
    expect(notGiven(p.saves)).toBe(true);
  });
});

describe("TikTok (totals and videos)", () => {
  let views = 100;
  const vid = (extra: object = {}) => ({ id: "111",
    create_time: Date.parse("2026-12-01") / 1000, title: "t", duration: 20,
    view_count: views, like_count: 10, comment_count: 2, share_count: 1,
    ...extra });
  it("gives a day by the difference of two readings, marked", async () => {
    const list = TT.at("POST", "/v2/video/list/", () => TT.ok({
      videos: [vid()], cursor: 1, has_more: false }));
    const r = await TT.rig([TT.tokens().h, TT.user(), list]);
    await TT.signedIn(r);
    const { store, j } = jobs((c: string, i: unknown) =>
      r.connector.read(c, i as never));
    expect((await j.readDay(C, "tiktok", "2026-12-04")).ok).toBe(true);
    const first = await day(store, "tiktok", "2026-12-04");
    expect(first.figures.followers).toBe(1200);
    expect(notGiven(first.figures.views)).toBe(true);
    expect(first.figures.views.notGiven).toContain("no earlier reading");
    expect(first.derived).toBeUndefined();
    views = 160;
    expect((await j.readDay(C, "tiktok", "2026-12-05")).ok).toBe(true);
    const next = await day(store, "tiktok", "2026-12-05");
    expect(next.figures).toMatchObject({ views: 60, likes: 0,
      comments: 0, shares: 0, interactions: 0, followers: 1200 });
    expect(next.derived.between).toEqual(["tiktok/2026-12-04",
      "tiktok/2026-12-05"]);
    expect(next.derived.figures).toContain("views");
    expect(notGiven(next.figures.reach)).toBe(true);
    expect(notGiven(next.figures.profileVisits)).toBe(true);
    const id = await post(store, 2, "tiktok", "111",
      "2026-12-01T10:00:00.000Z");
    expect((await j.readPost(C, id, "72h")).ok).toBe(true);
    expect((await postAt(store, id)).figures).toMatchObject({ views: 160,
      likes: 10, comments: 2, shares: 1 });
  });
});

describe("X (totals and posts)", () => {
  let imp = 100;
  it("gives a day by the difference of two readings, marked", async () => {
    const r = XX.rig([...XX.healthy(), XX.at("GET", "2/users/4242/tweets",
      () => XX.json(200, { data: [{ id: "11",
        created_at: "2026-12-01T10:00:00.000Z", public_metrics: {
          like_count: 4, reply_count: 1, repost_count: 2, quote_count: 0,
          bookmark_count: 3, impression_count: imp } }],
      meta: { result_count: 1 } }))]);
    await XX.link(r);
    const { store, j } = jobs((c: string, i: unknown) =>
      r.connector.read(c, i as never));
    expect((await j.readDay(C, "x", "2026-12-04")).ok).toBe(true);
    expect((await day(store, "x", "2026-12-04")).figures.followers)
      .toBe(120);
    imp = 175;
    expect((await j.readDay(C, "x", "2026-12-05")).ok).toBe(true);
    const next = await day(store, "x", "2026-12-05");
    expect(next.figures).toMatchObject({ views: 75, likes: 0 });
    expect(next.derived.between[0]).toBe("x/2026-12-04");
    const id = await post(store, 3, "x", "11", "2026-12-01T10:00:00.000Z");
    expect((await j.readPost(C, id, "72h")).ok).toBe(true);
    const p = (await postAt(store, id)).figures;
    expect(p).toMatchObject({ views: 175, likes: 4, comments: 1,
      shares: 2, saves: 3 });
    expect(notGiven(p.reach)).toBe(true);
  });
});

describe("YouTube (days, totals and videos)", () => {
  const HEAD = ["day", "views", "estimatedMinutesWatched",
    "averageViewDuration", "likes", "comments", "shares",
    "subscribersGained", "subscribersLost"].map((name) => ({ name,
    columnType: "x", dataType: "x" }));
  it("reads a day and a video as the connector gives them", async () => {
    const r = await YT.rig([YT.data("GET", "channels", (u) =>
      u.searchParams.get("part") === "statistics"
        ? YT.json(200, { items: [{ statistics: { viewCount: "900",
          videoCount: "7" } }] })
        : YT.channels().call(null, { method: "GET", url: u.toString(),
          headers: {} }, u)),
    YT.at("GET", "youtubeanalytics.googleapis.com", "/v2/reports", () =>
      YT.json(200, { columnHeaders: HEAD, rows: [
        ["2026-11-30", 10, 20, 30, 1, 0, 2, 3, 1]] })),
    YT.data("GET", "playlistItems", () => YT.json(200, { items: [{
      snippet: { resourceId: { videoId: "vidDemo0001" } } }] })),
    YT.data("GET", "videos", () => YT.json(200, { items: [{ id:
      "vidDemo0001", snippet: { title: "Fresh", publishedAt:
        "2026-12-01T10:00:00Z" }, statistics: { viewCount: "50",
        likeCount: "5", commentCount: "2" }, contentDetails: {
        duration: "PT45S" } }] }))]);
    await YT.link(r);
    const { store, j } = jobs((c: string, i: unknown) =>
      r.connector.read(c, i as never));
    expect((await j.readDay(C, "youtube", "2026-11-30")).ok).toBe(true);
    const d = (await day(store, "youtube", "2026-11-30")).figures;
    expect(d).toMatchObject({ views: 10, likes: 1, comments: 0, shares: 2 });
    expect(notGiven(d.interactions)).toBe(true);
    expect(notGiven(d.reach)).toBe(true);
    const id = await post(store, 4, "youtube", "vidDemo0001",
      "2026-12-01T10:00:00.000Z");
    expect((await j.readPost(C, id, "72h")).ok).toBe(true);
    const p = (await postAt(store, id)).figures;
    expect(p).toMatchObject({ views: 50, likes: 5, comments: 2 });
    expect(notGiven(p.shares)).toBe(true);
  });
});

describe("LinkedIn (days and posts)", () => {
  const MS = (d: string) => Date.parse(d);
  it("reads a day and a post as the connector gives them", async () => {
    const r = LI.rig([...LI.healthy(),
      LI.at("GET", "organizationalEntityShareStatistics", (u) =>
        u.searchParams.has("shares") || u.searchParams.has("ugcPosts")
          ? LI.json(200, { elements: [{ share: "urn:li:share:71",
            totalShareStatistics: { impressionCount: 50, clickCount: 2,
              likeCount: 1, commentCount: 0, shareCount: 0,
              uniqueImpressionsCount: 40 } }] })
          : LI.json(200, { elements: [{ timeRange: { start: MS(
            "2026-11-10"), end: MS("2026-11-10") + 86_400_000 },
          totalShareStatistics: { impressionCount: 100, clickCount: 7,
            likeCount: 3, commentCount: 1, shareCount: 0,
            uniqueImpressionsCount: 80 } }] })),
      LI.at("GET", "organizationalEntityFollowerStatistics", () =>
        LI.json(200, { elements: [] })),
      LI.at("GET", "organizationPageStatistics", () => LI.json(200, {
        elements: [{ timeRange: { start: MS("2026-11-10"),
          end: MS("2026-11-11") }, totalPageStatistics: { views: {
          allPageViews: { pageViews: 9, uniquePageViews: 5 } } } }] })),
      LI.at("GET", "posts", () => LI.json(200, { elements: [{ id:
        "urn:li:share:71", publishedAt: MS("2026-11-10") }] }))]);
    await LI.link(r);
    const { store, j } = jobs((c: string, i: unknown) =>
      r.connector.read(c, i as never));
    expect((await j.readDay(C, "linkedin", "2026-11-10")).ok).toBe(true);
    const d = (await day(store, "linkedin", "2026-11-10")).figures;
    expect(d).toMatchObject({ views: 100, reach: 80, likes: 3,
      comments: 1, shares: 0, profileVisits: 9 });
    expect(notGiven(d.interactions)).toBe(true);
    expect(notGiven(d.followers)).toBe(true);
    const id = await post(store, 5, "linkedin", "urn:li:share:71",
      "2026-11-10T08:00:00.000Z");
    expect((await j.readPost(C, id, "72h")).ok).toBe(true);
    expect((await postAt(store, id)).figures).toMatchObject({ views: 50,
      reach: 40, likes: 1 });
  });
});

describe("Snapchat (days and Spotlights)", () => {
  const dayRow = (d: string, f: Record<string, string>) => ({
    start_time: `${d}T00:00:00Z`, end_time: `${d}T23:59:59Z`,
    fields: Object.entries(f).map(([k, v]) => ({ field: { field_name: k,
      report_dimension: "DEFAULT" }, stats: [{ value: v }] })) });
  it("reads a day and a Spotlight as the connector gives them",
    async () => {
      const h = SN.at("GET", /\/stats$/, (u) =>
        u.searchParams.get("assetType") === "SPOTLIGHT"
          ? SN.json(200, { request_status: "SUCCESS", assets: [{
            sub_request_status: "SUCCESS", asset_type: "SPOTLIGHT",
            asset_id: "W7_EDlXWTBiXAEEniNoMPwAAYaW", timeseries: [
              dayRow("2026-12-01", { VIEWS: "40", SHARES: "3" })] }] })
          : SN.json(200, { request_status: "SUCCESS", assets: [{
            asset_type: "PROFILE", timeseries: [dayRow("2026-12-01",
              { VIEWS: "100", SHARES: "5", SUBSCRIBES: "3",
                UNSUBSCRIBES: "1" })] }] }));
      const r = SN.rig([SN.me, h]);
      await SN.link(r);
      const { store, j } = jobs((c: string, i: unknown) =>
        r.connector.read(c, i as never));
      expect((await j.readDay(C, "snapchat", "2026-12-01")).ok).toBe(true);
      const d = (await day(store, "snapchat", "2026-12-01")).figures;
      expect(d).toMatchObject({ views: 100, shares: 5 });
      expect(notGiven(d.reach)).toBe(true);
      expect(notGiven(d.followers)).toBe(true);
      const id = await post(store, 6, "snapchat",
        "W7_EDlXWTBiXAEEniNoMPwAAYaW", "2026-12-01T10:00:00.000Z");
      expect((await j.readPost(C, id, "72h")).ok).toBe(true);
      expect((await postAt(store, id)).figures).toMatchObject({
        views: 40, shares: 3 });
    });
});

describe("Google Business Profile (days and posts)", () => {
  const PERF = "businessprofileperformance.googleapis.com";
  const dv = (d: number, value?: string) => ({ date: { year: 2026,
    month: 12, day: d }, ...(value === undefined ? {} : { value }) });
  const series = (metric: string, vals: ReturnType<typeof dv>[]) => ({
    dailyMetric: metric, timeSeries: { datedValues: vals } });
  it("reads a day and a post as the connector gives them", async () => {
    const impressions = ["BUSINESS_IMPRESSIONS_DESKTOP_MAPS",
      "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH",
      "BUSINESS_IMPRESSIONS_MOBILE_MAPS",
      "BUSINESS_IMPRESSIONS_MOBILE_SEARCH"];
    const x = await GBP.linked([GBP.at("GET", PERF,
      "locations/222:fetchMultiDailyMetricsTimeSeries", () =>
        GBP.json(200, { multiDailyMetricTimeSeries: [{
          dailyMetricTimeSeries: [...impressions.map((m) =>
            series(m, [dv(1, "10")])),
          series("WEBSITE_CLICKS", [dv(1, "5")])] }] })),
    GBP.at("GET", GBP.V4, `${GBP.LOC}/reviews`, () => GBP.json(200, {
      averageRating: 4.6, totalReviewCount: 3, reviews: [] })),
    GBP.at("GET", GBP.V4, `${GBP.LOC}/localPosts`, () => GBP.json(200, {
      localPosts: [{ name: `${GBP.LOC}/localPosts/p1`, state: "LIVE",
        topicType: "STANDARD", createTime: "2026-12-01T10:00:00Z" }] })),
    GBP.at("POST", GBP.V4, `${GBP.LOC}/localPosts:reportInsights`, () =>
      GBP.json(200, { localPostMetrics: [{ localPostName:
        `${GBP.LOC}/localPosts/p1`, metricValues: [{ metric:
          "LOCAL_POST_VIEWS_SEARCH", totalValue: { value: "40" } }] }] }))]);
    const { store, j } = jobs((c: string, i: unknown) =>
      x.r.connector.read(c, i as never));
    expect((await j.readDay(C, "google-business-profile", "2026-12-01")).ok)
      .toBe(true);
    const d = (await day(store, "google-business-profile",
      "2026-12-01")).figures;
    expect(d).toMatchObject({ views: 40, linkTaps: 5 });
    expect(notGiven(d.reach)).toBe(true);
    const id = await post(store, 7, "google-business-profile",
      `${GBP.LOC}/localPosts/p1`, "2026-12-01T10:00:00.000Z");
    expect((await j.readPost(C, id, "72h")).ok).toBe(true);
    const p = (await postAt(store, id)).figures;
    expect(p.views).toBe(40);
    expect(notGiven(p.linkTaps)).toBe(true);
  });
});

describe("a platform that cannot be read at all", () => {
  it("is a day not read with its reason, once, not a failure", async () => {
    const { store, j } = jobs(async () => ({ ok: false,
      code: "operation-not-offered", message: "no page answers it" }));
    const r = await j.readDay(C, "tiktok", "2026-12-04");
    expect(r.ok).toBe(true);
    expect((r as any).note).toContain("not read");
    const d = await day(store, "tiktok", "2026-12-04");
    expect(d).toMatchObject({ state: "failed", failure: {
      code: "operation-not-offered" } });
    expect(d.figures).toBeUndefined();
  });
  it("a transient failure is still a failure, to be tried again",
    async () => {
      const { j } = jobs(async () => ({ ok: false, code: "platform-error",
        message: "down" }));
      expect(await j.readDay(C, "instagram", "2026-12-04"))
        .toMatchObject({ ok: false, code: "failed" });
    });
});
