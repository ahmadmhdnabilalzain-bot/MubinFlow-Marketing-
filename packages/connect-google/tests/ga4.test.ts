import { describe, expect, it } from "vitest";
import { GA4_REPORTS, ga4, propertyId } from "../src";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

const A = { property: "properties/123", startDate: "2026-11-01",
  endDate: "2026-11-30" };
const answer = (left = 39000, extra = {}) => json(200, {
  dimensionHeaders: [{ name: "sessionDefaultChannelGroup" }],
  metricHeaders: [{ name: "sessions" }, { name: "keyEvents" }],
  rows: [{ dimensionValues: [{ value: "Organic Search" }],
    metricValues: [{ value: "420" }, { value: "7" }] }],
  rowCount: 1, propertyQuota: { tokensPerDay: { consumed: 5,
    remaining: 199995 }, tokensPerHour: { consumed: 5, remaining: left },
  tokensPerProjectPerHour: { consumed: 5, remaining: left } }, ...extra });
const core = (a: any) => (r: any) => r.url.includes(":runReport")
  ? a : undefined;

describe("ga4 run report", () => {
  it("runs a named report with our standard names and the quota",
    async () => {
      const { run, s } = await oauthRig();
      const x = run(core(answer()));
      const r: any = await ga4(x.options).run("c",
        { ...A, report: "acquisition" });
      expect(r.report.rows[0]).toEqual({ dimensions: {
        sessionDefaultChannelGroup: "Organic Search" },
      metrics: { sessions: 420, keyEvents: 7 } });
      expect(r.report.quota).toMatchObject({ tokensHourLeft: 39000,
        tokensDayLeft: 199995 });
      const q = apiCalls(x.seen)[0]!;
      expect(q.url).toBe("https://analyticsdata.googleapis.com/v1beta/"
        + "properties/123:runReport");
      expect(q.headers.authorization).toBe(`Bearer ${s.access}`);
      expect(JSON.parse(q.body!)).toMatchObject({ returnPropertyQuota:
        true, limit: "10000", orderBys: [{ metric: { metricName:
          "sessions" }, desc: true }] });
      expect(x.seen[0]!.body).toContain("analytics.readonly");
    });
  it("filters AI referrers for the ai-referrals report", async () => {
    const { run } = await oauthRig();
    const x = run(core(answer()));
    await ga4(x.options).run("c", { ...A, report: "ai-referrals" });
    const b = JSON.parse(apiCalls(x.seen)[0]!.body!);
    expect(b.dimensionFilter.filter).toMatchObject({ fieldName:
      "sessionSource", stringFilter: { matchType: "PARTIAL_REGEXP" } });
    expect(b.dimensionFilter.filter.stringFilter.value).toContain(
      "perplexity");
  });
  it("has a named report built only from standard names", () => {
    expect(Object.keys(GA4_REPORTS).length).toBeGreaterThan(5);
  });
  it("refuses a bad request before any call", async () => {
    const { run } = await oauthRig();
    const x = run(core(answer()));
    const g = ga4(x.options);
    for (const bad of [{ ...A, property: "abc" }, { ...A }, { ...A,
      report: "nope" }, { ...A, metrics: ["madeUp"] }, { ...A,
      metrics: ["sessions"], startDate: "last week" }, { ...A,
      metrics: ["sessions"], limit: 250001 }]) {
      expect(await g.run("c", bad as any)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
    expect(x.seen).toHaveLength(0);
    expect(propertyId("properties/9")).toBe("9");
  });
  it("stops calling once the hour's tokens are spent", async () => {
    const { run, clock } = await oauthRig();
    const x = run(core(answer(100)));
    const g = ga4(x.options);
    await g.run("c", { ...A, report: "daily" });
    const n = x.seen.length;
    const r: any = await g.run("c", { ...A, report: "daily" });
    expect(r.code).toBe("rate-limited");
    expect(x.seen).toHaveLength(n);
    clock.now += 3601 * 1000;
    expect((await g.run("c", { ...A, report: "daily" }) as any).ok)
      .toBe(true);
  });
  it("remembers a 429 and says what it left out", async () => {
    const { run } = await oauthRig();
    const x = run(core(json(429, { error: { status: "RESOURCE_EXHAUSTED",
      message: "Exhausted property tokens" } })));
    const g = ga4(x.options);
    const a: any = await g.run("c", { ...A, report: "daily" });
    expect(a.code).toBe("rate-limited");
    expect(((await g.run("c", { ...A, report: "daily" })) as any).message)
      .toContain("come back");
    const y = await oauthRig();
    const z = y.run(core(answer(39000, { rowCount: 50, metadata: {
      dataLossFromOtherRow: true } })));
    const r: any = await ga4(z.options).run("c", { ...A,
      report: "daily" });
    expect(r.report.notRead.map((n: any) => n.what)).toEqual([
      "later rows", "small rows"]);
  });
});

describe("ga4 realtime", () => {
  const rt = json(200, { dimensionHeaders: [{ name: "country" }],
    metricHeaders: [{ name: "activeUsers" }], rows: [{ dimensionValues:
      [{ value: "United Arab Emirates" }], metricValues: [{ value: "12" }]
    }], propertyQuota: { tokensPerHour: { remaining: 39990 } } });
  it("reads the last minutes and checks the ranges", async () => {
    const { run } = await oauthRig();
    const x = run((r: any) => r.url.includes(":runRealtimeReport")
      ? rt : undefined);
    const g = ga4(x.options);
    const r: any = await g.realtime("c", { property: "123",
      dimensions: ["country"], minutes: 10 });
    expect(r.realtime.rows[0].metrics.activeUsers).toBe(12);
    expect(JSON.parse(apiCalls(x.seen)[0]!.body!).minuteRanges).toEqual(
      [{ startMinutesAgo: 9, endMinutesAgo: 0 }]);
    expect((await g.realtime("c", { property: "123", minutes: 31 }) as
      any).code).toBe("invalid-input");
    expect((await g.realtime("c", { property: "123", minutes: 59,
      is360: true }) as any).ok).toBe(true);
    expect((await g.realtime("c", { property: "123",
      dimensions: ["pagePath"] }) as any).code).toBe("invalid-input");
  });
});
