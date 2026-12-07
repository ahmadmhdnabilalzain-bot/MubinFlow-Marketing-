import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

const MS = (d: string) => Date.parse(d);
const share = (d: string, extra: object = {}) => ({ timeRange: {
  start: MS(d), end: MS(d) + 86_400_000 }, totalShareStatistics: {
  impressionCount: 100, clickCount: 7, likeCount: 3, commentCount: 1,
  shareCount: 0, engagement: 0.1, ...extra } });

function stats(o: { followers?: number } = {}) {
  return [...healthy(),
    at("GET", "organizationalEntityShareStatistics", (u) => {
      if (u.searchParams.has("shares") || u.searchParams.has("ugcPosts")) {
        return json(200, { elements: [{ share: "urn:li:share:71",
          totalShareStatistics: { impressionCount: 50, clickCount: 2,
            likeCount: 1, commentCount: 0, shareCount: 0,
            engagement: 0.04, uniqueImpressionsCount: 40 } }] });
      }
      return json(200, { elements: [
        share("2026-11-10", { uniqueImpressionsCount: 80 }),
        share("2026-11-11")] });
    }),
    at("GET", "organizationalEntityFollowerStatistics", (u) =>
      u.searchParams.has("timeIntervals")
        ? (o.followers ? json(o.followers, { message: "denied",
          status: o.followers }) : json(200, { elements: [{ timeRange: {
          start: MS("2026-11-10"), end: MS("2026-11-11") }, followerGains: {
          organicFollowerGain: 4, paidFollowerGain: 1 } }] }))
        : json(200, { elements: [{ followerCountsByGeoCountry: [{
          geo: "urn:li:geo:103644278", followerCounts: {
            organicFollowerCount: 12, paidFollowerCount: 0 } }] }] })),
    at("GET", "organizationPageStatistics", () => json(200, { elements: [{
      timeRange: { start: MS("2026-11-10"), end: MS("2026-11-11") },
      totalPageStatistics: { views: { allPageViews: { pageViews: 9,
        uniquePageViews: 5 } } } }] })),
    at("GET", "posts", () => json(200, { elements: [{ id:
      "urn:li:share:71", publishedAt: MS("2026-11-10") }] }))];
}
const span = { platform: "linkedin" as const, from: "2026-11-10",
  to: "2026-11-11" };

describe("readResults", () => {
  it("gives each day, the audience and the posts, as data", async () => {
    const r = rig(stats());
    await link(r);
    const out: any = await r.connector.readResults(CLIENT, span);
    expect(out.ok).toBe(true);
    const d = out.answer.data;
    expect(out.answer).toMatchObject({ asData: true, platform: "linkedin" });
    expect(d.days[0]).toMatchObject({ day: "2026-11-10", shares: {
      impressions: 100, uniqueImpressions: 80, clicks: 7 },
    followers: { organicGain: 4, paidGain: 1 }, pageViews: { views: 9,
      uniqueViews: 5 } });
    expect(d.audience.followerCountsByGeoCountry[0]).toMatchObject({
      geo: "urn:li:geo:103644278", organic: 12, paid: 0 });
    expect(d.posts[0]).toMatchObject({ id: "urn:li:share:71",
      impressions: 50, uniqueImpressions: 40 });
    const q = r.seen.find((x) => x.url.includes(
      "organizationalEntityShareStatistics") && x.url.includes(
      "timeIntervals"))!.url;
    expect(q).toContain("timeIntervals=(timeRange%3A(start%3A");
    expect(q).toContain(`end%3A${MS("2026-11-12")}`);
  });

  it("a figure LinkedIn did not give is not given, never 0", async () => {
    const r = rig(stats());
    await link(r);
    const out: any = await r.connector.readResults(CLIENT, span);
    const second = out.answer.data.days[1];
    expect(second.shares.uniqueImpressions).toBeUndefined();
    expect(second.shares.impressions).toBe(100);
    const gaps = out.answer.data.notRead.map((n: any) => n.what);
    expect(gaps).toContain("shares.uniqueImpressions on 2026-11-11");
  });

  it("a secondary read that is refused is named, not hidden",
    async () => {
      const r = rig(stats({ followers: 403 }));
      await link(r);
      const out: any = await r.connector.readResults(CLIENT, span);
      expect(out.ok).toBe(true);
      expect(out.answer.data.days[0].followers).toBeUndefined();
      expect(out.answer.data.notRead.some((n: any) =>
        n.what === "follower gains" && n.why.includes("denied"))).toBe(true);
    });

  it("refuses a span over 90 days or older than a year", async () => {
    const r = rig(stats());
    await link(r);
    expect(await r.connector.readResults(CLIENT, { ...span, from:
      "2026-01-01" })).toMatchObject({ ok: false, code: "invalid-input" });
    expect(await r.connector.readResults(CLIENT, { ...span, from:
      "2025-01-01", to: "2025-01-10" })).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});

describe("read", () => {
  it("answers results and audiences; refuses other questions", async () => {
    const r = rig(stats());
    await link(r);
    const a: any = await r.connector.read(CLIENT, { client: CLIENT,
      platform: "linkedin", question: "audiences" } as never);
    expect(a.ok).toBe(true);
    expect(a.answer.data.days).toBeUndefined();
    expect(await r.connector.read(CLIENT, { client: CLIENT,
      platform: "linkedin", question: "campaigns" } as never))
      .toMatchObject({ ok: false });
    expect(await r.connector.read(CLIENT, { client: CLIENT,
      platform: "linkedin", question: "results", metrics: ["reach"] } as never))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("not linked is said", async () => {
    const r = rig(stats());
    expect(await r.connector.readResults(CLIENT, span)).toMatchObject({
      ok: false, code: "not-linked" });
  });
});
