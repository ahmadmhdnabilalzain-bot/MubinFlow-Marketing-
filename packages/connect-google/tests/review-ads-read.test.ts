// W-REVIEW signup-intake: bugs found reading the Google read paths and
// the Ads dry run cold.
import { describe, expect, it } from "vitest";
import {
  adsRead, buildPlan, createAdsReader, createReader, planWhy,
  wasteReport, type Plan,
} from "../src";
import { json, scripted } from "./kit";
import { oauthRig } from "./oauth-kit";

const ad = { headlines: ["Fast Visas", "Dubai Experts", "Book Today"],
  descriptions: ["Visa help for UAE residents.", "Clear fees, no "
    + "surprises."], finalUrl: "https://example.test/visa" };
const plan = (over: Partial<Plan> = {}): Plan => ({ customer: "1234567890",
  currency: "AED", campaign: { name: "Visa search", dailyBudget: 120,
    bidding: "MAXIMIZE_CONVERSIONS", locations: ["2784"],
    languages: ["1019"] },
  adGroups: [{ name: "Visa", keywords: [{ text: "visa agent dubai",
    match: "PHRASE" }], ads: [ad] }], negatives: [], ...over });
const group = (cpcBid: number) => ({ adGroups: [{ name: "Visa", cpcBid,
  keywords: [{ text: "visa", match: "BROAD" as const }], ads: [ad] }] });

describe("a plan cannot pass its money limits", () => {
  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "refuses a bid of %s on a broad keyword", (bid) => {
      expect(planWhy(plan(group(bid))).join()).toMatch(/bid/);
      expect(buildPlan(plan(group(bid))).ready).toBe(false);
    });
  it("accepts a real bid on a broad keyword", () => {
    expect(planWhy(plan(group(2.5)))).toEqual([]);
  });
  it("refuses a budget that is not a finite sum", () => {
    const c = plan().campaign;
    for (const b of [Number.POSITIVE_INFINITY, Number.NaN]) {
      const p = plan({ campaign: { ...c, dailyBudget: b } });
      expect(buildPlan(p).ready).toBe(false);
    }
  });
});

describe("a plan's other text is checked before anything is written",
  () => {
    it("refuses a long callout, a long sitelink and an empty negative",
      () => {
        const w = planWhy(plan({ callouts: ["x".repeat(26)],
          sitelinks: [{ text: "y".repeat(26),
            finalUrl: "https://example.test/p" }],
          negatives: [{ text: " ", match: "EXACT" }] })).join(" | ");
        expect(w).toMatch(/callout/);
        expect(w).toMatch(/sitelink/);
        expect(w).toMatch(/negative/);
      });
    it("refuses an empty description", () => {
      const a = { ...ad, descriptions: ["Visa help.", "  "] };
      const p = plan({ adGroups: [{ name: "V", keywords: [{ text: "v",
        match: "EXACT" }], ads: [a] }] });
      expect(planWhy(p).join()).toMatch(/description/);
    });
  });

const row = (term: string, cost: number, clicks: number, conv: number) =>
  ({ term, cost, clicks, conversions: conv, campaignId: "1",
    adGroupId: "9", currency: "AED" });

describe("search-term waste never blocks a search that converted", () => {
  it("does not propose a phrase negative a converting term holds",
    async () => {
      const r = wasteReport([row("free cake delivery", 30, 9, 0),
        row("free tasting booking", 40, 10, 3)],
      { brand: [], brandCampaigns: [], minCost: 20 });
      const phrase = r.proposals.filter((p) => p.match === "PHRASE");
      expect(phrase).toEqual([]);
      // the term that did nothing can still be stopped on its own
      expect(r.proposals.map((p) => p.text)).toEqual(
        ["free cake delivery"]);
    });
});

describe("a failure at Google's token address is not a lapsed grant", () => {
  const TOKEN = "https://oauth2.googleapis.com/token";
  it.each([503, 500])("gsc: HTTP %s is a provider error", async (st) => {
    const o = await oauthRig();
    const sc = scripted((r) => r.url === TOKEN ? json(st, {}) : undefined);
    const rd = createReader({ ...o.base, http: sc.http });
    const r: any = await rd.begin().get({ service: "gsc", key: "k" },
      "https://www.googleapis.com/webmasters/v3/sites");
    expect(r).toMatchObject({ ok: false, code: "provider-error" });
  });
  it("gsc: a refused grant is still not connected", async () => {
    const o = await oauthRig();
    const sc = scripted((r) => r.url === TOKEN
      ? json(400, { error: "invalid_grant" }) : undefined);
    const rd = createReader({ ...o.base, http: sc.http });
    const r: any = await rd.begin().get({ service: "gsc", key: "k" },
      "https://www.googleapis.com/webmasters/v3/sites");
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
  });
  it("ads: HTTP 503 is a provider error", async () => {
    const o = await oauthRig();
    const sc = scripted((r) => r.url === TOKEN ? json(503, {}) : undefined);
    const rd = createAdsReader({ ...o.base, developerTokenRef: "x",
      http: sc.http });
    const r: any = await rd.begin().accessible();
    expect(r).toMatchObject({ ok: false, code: "provider-error" });
  });
});

describe("a report that is cut says so", () => {
  it("names the rows left out when more than 50,000 came back",
    async () => {
      const o = await oauthRig();
      const rows = Array.from({ length: 10000 }, () => ({
        campaign: { id: "1" } }));
      let page = 0;
      const x = o.run((r) => {
        if (!r.url.endsWith("/googleAds:search")) return undefined;
        page += 1;
        return json(200, { results: rows, ...(page < 6
          ? { nextPageToken: `p${page}` } : {}) });
      });
      // a developer token sealed beside the rest
      const host = (o.base.secrets as any);
      const sealed: any = await host.seal("operator", {
        purpose: "google-oauth", value: "dev-token-value" });
      const r: any = await adsRead({ ...x.options,
        developerTokenRef: sealed.ref }).campaigns("c", {
        customer: "1234567890", startDate: "2026-11-01",
        endDate: "2026-11-30", pages: 10 });
      expect(r.ok).toBe(true);
      expect(r.items).toHaveLength(50000);
      expect(r.notRead.length).toBeGreaterThan(0);
    });
});
