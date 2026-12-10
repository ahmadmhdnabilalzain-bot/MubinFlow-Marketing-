import { describe, expect, it } from "vitest";
import { searchConsole } from "../src";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

const SITE = "sc-domain:shop.test";
const Q = { site: SITE, startDate: "2026-11-01", endDate: "2026-11-30" };
const row = (k: string, c = 5) => ({ keys: [k], clicks: c,
  impressions: 100, ctr: 0.05, position: 3.2 });
const analytics = (rows: unknown[], extra = {}) => (r: any) =>
  r.url.includes("/searchAnalytics/query") ? json(200, { rows,
    responseAggregationType: "byProperty", ...extra }) : undefined;

describe("search analytics", () => {
  it("reads rows by query with a bearer token, never a key", async () => {
    const { run, s } = await oauthRig();
    const x = run(analytics([row("sofa dubai"), row("sofa")]));
    const r: any = await searchConsole(x.options).query("c",
      { ...Q, by: "query" });
    expect(r.report.rows).toHaveLength(2);
    expect(r.report.rows[0]).toMatchObject({ keys: ["sofa dubai"],
      clicks: 5, position: 3.2 });
    const q = apiCalls(x.seen)[0]!;
    expect(q.headers.authorization).toBe(`Bearer ${s.access}`);
    expect(q.url).not.toContain(s.access);
    expect(JSON.parse(q.body!)).toMatchObject({ dimensions: ["query"],
      rowLimit: 1000, startRow: 0 });
    const t = x.seen[0]!;
    expect(t.body).toContain("grant_type=refresh_token");
    expect(t.body).toContain("webmasters.readonly");
  });
  it("pages while the rows fill the limit, and says more may exist",
    async () => {
      const { run } = await oauthRig();
      const x = run((r: any) => r.url.includes("searchAnalytics")
        ? json(200, { rows: [row("a"), row("b")] }) : undefined);
      const r: any = await searchConsole(x.options).query("c",
        { ...Q, by: "page", rowLimit: 2, pages: 2 });
      expect(r.report.rows).toHaveLength(4);
      expect(apiCalls(x.seen).map((c) => JSON.parse(c.body!).startRow))
        .toEqual([0, 2]);
      expect(r.report.notRead.map((n: any) => n.what)).toContain(
        "later rows");
    });
  it("refuses a bad query before any call", async () => {
    const { run } = await oauthRig();
    const x = run(analytics([]));
    const sc = searchConsole(x.options);
    for (const bad of [{ ...Q, site: "shop.test" },
      { ...Q, startDate: "2026-11-31" },
      { ...Q, startDate: "2026-12-01", endDate: "2026-11-01" },
      { ...Q, dimensions: ["query", "query"] },
      { ...Q, dimensions: ["colour"] }, { ...Q, rowLimit: 25001 },
      { ...Q, filters: [{ dimension: "query", operator: "like",
        expression: "x" }] }]) {
      expect(await sc.query("c", bad as any)).toMatchObject({
        ok: false, code: "invalid-input" });
    }
    expect(x.seen).toHaveLength(0);
  });
  it("sends filters and the device and country views", async () => {
    const { run } = await oauthRig();
    const x = run(analytics([row("MOBILE")]));
    await searchConsole(x.options).query("c", { ...Q, by: "device",
      filters: [{ dimension: "country", expression: "are" }] });
    expect(JSON.parse(apiCalls(x.seen)[0]!.body!)).toMatchObject({
      dimensions: ["device"], dimensionFilterGroups: [{ groupType:
        "and", filters: [{ dimension: "country", operator: "equals",
          expression: "are" }] }] });
  });
});

describe("quota and sign-in", () => {
  it("remembers a 429 and refuses until the time given", async () => {
    const { run, clock } = await oauthRig();
    const x = run((r: any) => r.url.includes("searchAnalytics")
      ? json(429, { error: { code: 429, status: "RESOURCE_EXHAUSTED",
        message: "quotaExceeded" } }) : undefined);
    const sc = searchConsole(x.options);
    const a: any = await sc.query("c", Q);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    expect(a.message).toContain("2026-12-10T10:15:00");
    const n = x.seen.length;
    const b: any = await sc.query("c", Q);
    expect(b.code).toBe("rate-limited");
    expect(x.seen).toHaveLength(n);
    clock.now += 16 * 60000;
    expect((await sc.query("c", Q) as any).code).toBe("rate-limited");
    expect(x.seen.length).toBe(n + 1);
  });
  it("maps 401, 403 and 404 and never repeats a call", async () => {
    for (const [st, code] of [[401, "not-connected"],
      [403, "not-connected"], [404, "not-found"]] as const) {
      const { run } = await oauthRig();
      const x = run((r: any) => r.url.includes("searchAnalytics")
        ? json(st, { error: { message: "no" } }) : undefined);
      const r: any = await searchConsole(x.options).query("c", Q);
      expect(r.code).toBe(code);
      expect(apiCalls(x.seen)).toHaveLength(1);
    }
  });
  it("is not connected when the grant has lapsed, no secret shown",
    async () => {
      const { run, s } = await oauthRig();
      const x = run((r: any) => r.url.includes("oauth2")
        ? json(400, { error: "invalid_grant",
          error_description: s.refresh }) : undefined);
      const bad = { ...x.options, http: async (q: any) =>
        q.url.includes("oauth2") ? json(400, { error: "invalid_grant" })
          : json(200, {}) };
      const r: any = await searchConsole(bad).query("c", Q);
      expect(r.code).toBe("not-connected");
      expect(JSON.stringify(r)).not.toContain(s.refresh);
      expect(r.message).toContain("lapsed");
    });
  it("is not connected when a secret is missing", async () => {
    const { run, base } = await oauthRig();
    const x = run(analytics([]));
    const r: any = await searchConsole({ ...x.options,
      refreshRef: "nope" }).query("c", Q);
    expect(r.code).toBe("not-connected");
    expect(base.app.idRef).toBeTruthy();
  });
  it("keeps the token for the next call within its life", async () => {
    const { run, clock } = await oauthRig();
    const x = run(analytics([row("a")]));
    const sc = searchConsole(x.options);
    await sc.query("c", Q); await sc.query("c", Q);
    expect(x.seen.filter((r) => r.url.includes("oauth2"))).toHaveLength(1);
    clock.now += 3600 * 1000;
    await sc.query("c", Q);
    expect(x.seen.filter((r) => r.url.includes("oauth2"))).toHaveLength(2);
  });
  it("bounds the calls of one operation", async () => {
    const { run } = await oauthRig({ maxCalls: 1 });
    const x = run(analytics([row("a"), row("b")]));
    const r: any = await searchConsole(x.options).query("c",
      { ...Q, rowLimit: 2, pages: 3 });
    expect(r.code).toBe("rate-limited");
    expect(apiCalls(x.seen)).toHaveLength(1);
  });
});

describe("url inspection, sitemaps, properties", () => {
  const verdict = { inspectionResult: { inspectionResultLink:
    "https://search.google.com/x", indexStatusResult: { verdict: "PASS",
      coverageState: "Submitted and indexed", robotsTxtState: "ALLOWED",
      indexingState: "INDEXING_ALLOWED", lastCrawlTime:
      "2026-12-01T10:00:00Z", pageFetchState: "SUCCESSFUL",
    googleCanonical: "https://shop.test/a", userCanonical:
      "https://shop.test/a", crawledAs: "MOBILE",
    sitemap: ["https://shop.test/sitemap.xml"] },
    mobileUsabilityResult: { verdict: "PASS" } } };
  it("reads the index status of an address under the property",
    async () => {
      const { run } = await oauthRig();
      const x = run((r: any) => r.url.includes("index:inspect")
        ? json(200, verdict) : undefined);
      const r: any = await searchConsole(x.options).inspect("c",
        { url: "https://www.shop.test/a", site: SITE });
      expect(r.inspection).toMatchObject({ verdict: "PASS",
        coverage: "Submitted and indexed", crawledAs: "MOBILE",
        mobileVerdict: "PASS", sitemaps: ["https://shop.test/sitemap.xml"],
      });
      expect(JSON.parse(apiCalls(x.seen)[0]!.body!)).toEqual({
        inspectionUrl: "https://www.shop.test/a", siteUrl: SITE });
    });
  it("refuses an address outside the property", async () => {
    const { run } = await oauthRig();
    const x = run(() => undefined);
    const r: any = await searchConsole(x.options).inspect("c",
      { url: "https://other.test/a", site: SITE });
    expect(r.code).toBe("invalid-input");
    expect(x.seen).toHaveLength(0);
  });
  it("counts the day's inspections and stops at the page's limit",
    async () => {
      const { run } = await oauthRig();
      const x = run((r: any) => r.url.includes("index:inspect")
        ? json(200, verdict) : undefined);
      const sc = searchConsole(x.options);
      let last: any;
      for (let i = 0; i < 601; i++) {
        last = await sc.inspect("c", { url: "https://shop.test/a",
          site: SITE });
      }
      expect(last.code).toBe("rate-limited");
      expect(last.message).toContain("600 calls a minute");
      expect(apiCalls(x.seen)).toHaveLength(600);
    });
  it("names what the service did not give", async () => {
    const { run } = await oauthRig();
    const x = run((r: any) => r.url.includes("index:inspect")
      ? json(200, { inspectionResult: {} }) : undefined);
    const r: any = await searchConsole(x.options).inspect("c",
      { url: "https://shop.test/a", site: SITE });
    expect(r.inspection.notRead[0].what).toBe("index status");
  });
  it("lists sitemaps and properties", async () => {
    const { run } = await oauthRig();
    const x = run((r: any) => r.url.endsWith("/sitemaps") ? json(200, {
      sitemap: [{ path: "https://shop.test/sitemap.xml", isPending: false,
        isSitemapsIndex: false, type: "sitemap", errors: "2",
        warnings: "0", lastDownloaded: "2026-12-01T00:00:00Z",
        contents: [{ type: "web", submitted: "120", indexed: "100" }] }] })
      : r.url.endsWith("/sites") ? json(200, { siteEntry: [{ siteUrl:
        SITE, permissionLevel: "siteOwner" }] }) : undefined);
    const sc = searchConsole(x.options);
    const m: any = await sc.sitemaps("c", { site: SITE });
    expect(m.sitemaps[0]).toMatchObject({ errors: 2, warnings: 0,
      contents: [{ type: "web", submitted: 120, indexed: 100 }] });
    const p: any = await sc.sites("c");
    expect(p.sites).toEqual([{ site: SITE, permission: "siteOwner" }]);
  });
});
