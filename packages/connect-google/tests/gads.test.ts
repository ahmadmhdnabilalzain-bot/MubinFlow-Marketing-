import { describe, expect, it } from "vitest";
import { adsNotRead, adsRead, byDay, rangeWhy } from "../src";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

const R = { customer: "1234567890", startDate: "2026-11-01",
  endDate: "2026-11-30" };
const ADS = "https://googleads.googleapis.com/v26/customers/";

async function rig(more = {}) {
  const o = await oauthRig();
  const dev = `dev-${o.s.refresh.slice(0, 12)}`;
  const host = o.base.secrets as any;
  const sealed: any = await host.seal("operator", {
    purpose: "google-oauth", value: dev });
  const run = (...hs: any[]) => {
    const x = o.run(...hs);
    return { ...x, dev, o: { ...x.options, developerTokenRef:
      sealed.ref as string, ...more } };
  };
  return { ...o, run, dev };
}
const search = (rows: unknown[], extra = {}) => (r: any) =>
  r.url.endsWith("/googleAds:search") ? json(200, { results: rows,
    ...extra }) : undefined;
const m = { costMicros: "2500000", impressions: "100", clicks: "7",
  conversions: 2, conversionsValue: 300 };

describe("google ads reads", () => {
  it("sends the developer token, scope and login id", async () => {
    const { run, s } = await rig({ loginCustomerId: "9998887776" });
    const x = run(search([{ campaign: { id: "11", name: "Brand",
      status: "ENABLED", advertisingChannelType: "SEARCH" },
    campaignBudget: { amountMicros: "50000000" },
    customer: { currencyCode: "AED" }, metrics: m }]));
    const r: any = await adsRead(x.o).campaigns("c", R);
    expect(r.items[0]).toMatchObject({ id: "11", name: "Brand",
      dailyBudget: 50, currency: "AED", cost: 2.5, costMicros: 2500000,
      clicks: 7, conversions: 2, conversionValue: 300 });
    expect(r.version).toBe("v26");
    const q = apiCalls(x.seen)[0]!;
    expect(q.method).toBe("POST");
    expect(q.url).toBe(`${ADS}1234567890/googleAds:search`);
    expect(q.headers.authorization).toBe(`Bearer ${s.access}`);
    expect(q.headers["developer-token"]).toBe(x.dev);
    expect(q.headers["login-customer-id"]).toBe("9998887776");
    expect(x.seen[0]!.body).toContain("auth%2Fadwords");
    const body = JSON.parse(q.body!);
    expect(body.query).toMatch(/^SELECT .* FROM campaign WHERE /);
    expect(body.query).toContain("BETWEEN '2026-11-01' AND "
      + "'2026-11-30'");
  });
  it("follows nextPageToken and says when pages were left", async () => {
    const { run } = await rig();
    const x = run((r: any) => JSON.parse(r.body ?? "{}").pageToken
      ? json(200, { results: [{ adGroup: { id: "2", name: "b" } }] })
      : r.url.endsWith("/googleAds:search") ? json(200, { results: [{
        adGroup: { id: "1", name: "a", cpcBidMicros: "1500000" } }],
      nextPageToken: "p2" }) : undefined);
    const ok: any = await adsRead(x.o).adGroups("c", R);
    expect(ok.items.map((i: any) => i.id)).toEqual(["1", "2"]);
    expect(ok.items[0].cpcBid).toBe(1.5);
    expect(ok.notRead).toEqual([]);
    const y = run(search([{ adGroup: { id: "1" } }],
      { nextPageToken: "more" }));
    const cut: any = await adsRead(y.o).adGroups("c", { ...R, pages: 2 });
    expect(apiCalls(y.seen)).toHaveLength(2);
    expect(cut.notRead[0].what).toBe("later rows");
  });
  it("reads keywords and search terms", async () => {
    const { run } = await rig();
    const x = run((r: any) => r.body?.includes("keyword_view")
      ? json(200, { results: [{ adGroupCriterion: { criterionId: "9",
        keyword: { text: "sofa dubai", matchType: "PHRASE" },
        status: "ENABLED", negative: false }, adGroup: { id: "2" },
      campaign: { id: "1" }, metrics: m }] })
      : r.body?.includes("search_term_view") ? json(200, { results: [{
        searchTermView: { searchTerm: "cheap sofa‮", status:
          "NONE" }, campaign: { id: "1" }, adGroup: { id: "2" },
        metrics: m }] }) : undefined);
    const a = adsRead(x.o);
    const k: any = await a.keywords("c", R);
    expect(k.items[0]).toMatchObject({ text: "sofa dubai", match:
      "PHRASE", negative: false, cost: 2.5 });
    const t: any = await a.searchTerms("c", R);
    expect(t.items[0].term).toBe("cheap sofa");
    expect(JSON.parse(apiCalls(x.seen)[1]!.body!).query)
      .toContain("search_term_view");
  });
  it("gives spend and conversions by day, summed in micros",
    async () => {
      const { run } = await rig();
      const day = (d: string, id: string, c: string) => ({ segments: {
        date: d }, campaign: { id, name: id }, customer: {
        currencyCode: "AED" }, metrics: { costMicros: c,
        conversions: 1, clicks: "2" } });
      const x = run(search([day("2026-11-02", "1", "100000"),
        day("2026-11-01", "1", "300000"),
        day("2026-11-01", "2", "200000")]));
      const r: any = await adsRead(x.o).daily("c", R);
      expect(r.items).toHaveLength(3);
      expect(r.byDay.map((d: any) => [d.date, d.costMicros, d.cost,
        d.conversions])).toEqual([["2026-11-01", 500000, 0.5, 2],
        ["2026-11-02", 100000, 0.1, 1]]);
      expect(byDay([])).toEqual([]);
    });
  it("lists accessible accounts and a manager's clients", async () => {
    const { run } = await rig();
    const x = run((r: any) => r.url.endsWith(
      "customers:listAccessibleCustomers") ? json(200, { resourceNames:
        ["customers/111", "customers/222", "bad"] })
      : r.body?.includes("customer_client") ? json(200, { results: [{
        customerClient: { id: "5", descriptiveName: "Shop", level: "1",
          manager: false, status: "ENABLED", currencyCode: "AED",
          timeZone: "Asia/Dubai" } }] }) : undefined);
    const a = adsRead(x.o);
    const l: any = await a.accessible("c");
    expect(l.customers).toEqual(["111", "222"]);
    expect(apiCalls(x.seen)[0]!.method).toBe("GET");
    const s: any = await a.structure("c", { customer: "9998887776" });
    expect(s.items[0]).toMatchObject({ id: "5", name: "Shop", level: 1,
      currency: "AED", timeZone: "Asia/Dubai" });
  });
});

describe("google ads refusals", () => {
  it("refuses bad input before any call", async () => {
    const { run } = await rig();
    const x = run(search([]));
    const a = adsRead(x.o);
    for (const p of [{ ...R, customer: "123-456-7890" },
      { ...R, customer: "1; DROP" }, { ...R, startDate: "2026-11-31" },
      { ...R, startDate: "2026-12-01" },
      { ...R, startDate: "2025-01-01" }]) {
      expect(await a.campaigns("c", p)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
    expect(x.seen).toHaveLength(0);
    expect(rangeWhy(R)).toBeNull();
  });
  it("sends only a search or the account list", () => {
    expect(adsNotRead("POST", `${ADS}12/googleAds:search`)).toBeNull();
    expect(adsNotRead("GET", "https://googleads.googleapis.com/v26/"
      + "customers:listAccessibleCustomers")).toBeNull();
    for (const [mth, u] of [
      ["POST", `${ADS}12/googleAds:mutate`],
      ["POST", `${ADS}12/campaigns:mutate`],
      ["POST", `${ADS}12/googleAds:searchStream`],
      ["POST", "https://googleads.googleapis.com/v1/customers/12/"
        + "googleAds:search"],
      ["GET", `${ADS}12`], ["GET", "https://evil.test/v26/customers:"
        + "listAccessibleCustomers"]] as const) {
      expect(adsNotRead(mth, u)).not.toBeNull();
    }
  });
  it("is not connected without a developer token", async () => {
    const { run } = await rig();
    const x = run(search([]));
    const r: any = await adsRead({ ...x.o, developerTokenRef:
      "missing" }).campaigns("c", R);
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(apiCalls(x.seen)).toHaveLength(0);
  });
  it("sends no developer token and is not refused when none is set",
    async () => {
      const { run } = await rig();
      const x = run(search([]));
      const o: any = { ...x.o };
      delete o.developerTokenRef;
      const r: any = await adsRead(o).campaigns("c", R);
      expect(r.ok).not.toBe(false);
      const calls = apiCalls(x.seen) as any[];
      expect(calls.length).toBeGreaterThan(0);
      for (const c of calls) {
        expect(JSON.stringify(c.headers ?? {}).toLowerCase())
          .not.toContain("developer-token");
      }
    });
  it("maps quota and access answers, with no secret in them",
    async () => {
      const { run, s, dev, clock } = await rig() as any;
      const x = run((r: any) => r.url.endsWith("/googleAds:search")
        ? json(429, { error: { status: "RESOURCE_EXHAUSTED",
          message: `slow ${s.access} ${dev}` } },
        { "retry-after": "120" }) : undefined);
      const a = adsRead(x.o);
      const q: any = await a.campaigns("c", R);
      expect(q).toMatchObject({ ok: false, code: "rate-limited" });
      expect(JSON.stringify(q)).not.toContain(s.access);
      const again: any = await a.campaigns("c", R);
      expect(again.code).toBe("rate-limited");
      expect(apiCalls(x.seen)).toHaveLength(1);
      clock.now += 121000;
      const y = run((r: any) => r.url.endsWith("/googleAds:search")
        ? json(403, { error: { status: "PERMISSION_DENIED",
          message: "no access" } }) : undefined);
      expect(await adsRead(y.o).campaigns("c", R)).toMatchObject({
        ok: false, code: "not-connected" });
    });
});
