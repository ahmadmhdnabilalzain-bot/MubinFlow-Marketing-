// Google Ads, read only: account structure, campaigns, ad groups,
// keywords, search terms, and spend and conversions by day, through
// API v26 (see gads-limits.ts for the pages read and the day). Every
// read is a fixed query (gads-query.ts) over the two read addresses
// (gads-auth.ts). Nothing here creates, changes or removes anything.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { createAdsReader, type AdsOptions, type Reply } from
  "./gads-auth";
import { ADS_MAX_DAYS, ADS_SEARCH, ADS_VERSION } from "./gads-limits";
import { GAQL, type Range } from "./gads-query";
import { byDay, toAdGroup, toCampaign, toClient, toDay, toKeyword,
  toTerm } from "./gads-map";
import { clean } from "./clean";
import { dayOk, at, bad } from "./gsc-site";

const ID = /^\d{1,15}$/;
export type AdsTarget = { customer: string };
export type AdsRange = AdsTarget & Range & { pages?: number };

const MORE: NotRead = { what: "later rows", why: "the answer had more "
  + `pages of ${ADS_SEARCH.pageRows} rows than were asked for` };

const MAX_ROWS = 50000;
const CUT: NotRead = { what: "later rows", why: `more than ${MAX_ROWS} `
  + "rows came back and the rest were left out" };

/** Why a day range is not one report may ask for, or null. */
export function rangeWhy(r: Range): string | null {
  if (!dayOk(r.startDate) || !dayOk(r.endDate)) {
    return "a start and an end day are real days, YYYY-MM-DD";
  }
  if (r.startDate > r.endDate) return "the start day is after the end "
    + "day";
  const span = (Date.parse(r.endDate) - Date.parse(r.startDate)) / 864e5;
  return span + 1 > ADS_MAX_DAYS ? `a report spans at most `
    + `${ADS_MAX_DAYS} days` : null;
}

async function pages(reader: ReturnType<typeof createAdsReader>,
  customer: string, query: string, limit: number):
Promise<Reply | { ok: true; json?: undefined; rows: any[];
  more: boolean }> {
  const op = reader.begin();
  const rows: any[] = [];
  let tok = "";
  for (let i = 0; i < limit; i++) {
    const r = await op.search(customer, query, tok || undefined);
    if (!r.ok) return r;
    rows.push(...(Array.isArray(r.json.results) ? r.json.results : []));
    tok = typeof r.json.nextPageToken === "string"
      ? r.json.nextPageToken : "";
    if (!tok) return { ok: true, rows, more: false };
  }
  return { ok: true, rows, more: true };
}

export function adsRead(o: AdsOptions) {
  const reader = createAdsReader(o);
  const done = (rows: any[], more: boolean, map: (x: any) => object) =>
    ({ items: rows.slice(0, MAX_ROWS).map(map), readAt: at(o.now()),
      source: "google-ads" as const, version: ADS_VERSION.version,
      notRead: [...(more ? [MORE] : []),
        ...(rows.length > MAX_ROWS ? [CUT] : [])] as NotRead[] });
  const run = async (customer: string, query: string, n: number | undefined,
    map: (x: any) => object) => {
    if (!ID.test(customer)) return bad("an account number is digits "
      + "only, no hyphens");
    const r = await pages(reader, customer, query,
      Math.min(Math.max(n ?? 5, 1), 10));
    if (!r.ok) return r;
    if (r.json !== undefined || !("rows" in r)) return r;
    return marketingOk(done(r.rows, r.more, map));
  };
  const ranged = (q: (r: Range) => string, map: (x: any) => object) =>
    (_c: string, p: AdsRange): Promise<any> => {
      const why = rangeWhy(p);
      return why ? Promise.resolve(bad(why))
        : run(p.customer, q(p), p.pages, map);
    };
  return { ...readers(o, reader, run, ranged), version:
    ADS_VERSION.version };
}

function readers(o: AdsOptions, reader: ReturnType<typeof createAdsReader>,
  run: (c: string, q: string, n: number | undefined,
    m: (x: any) => object) => Promise<any>,
  ranged: (q: (r: Range) => string, m: (x: any) => object) =>
    (c: string, p: AdsRange) => Promise<any>) {
  return {
    /** The accounts the sign-in can reach (resource names, digits). */
    accessible: async (_c: string) => {
      const r = await reader.begin().accessible();
      if (!r.ok) return r;
      const names: unknown[] = Array.isArray(r.json.resourceNames)
        ? r.json.resourceNames : [];
      const ids = names.map((n) => clean(n, 40).replace(
        /^customers\//, "")).filter((n) => ID.test(n)).slice(0, 1000);
      return marketingOk({ customers: ids, readAt: at(o.now()),
        source: "google-ads" as const, notRead: [] as NotRead[] });
    },
    /** A manager's tree of client accounts (run it on the manager). */
    structure: (_c: string, p: AdsTarget & { pages?: number }) =>
      run(p.customer, GAQL.structure(), p.pages, toClient),
    campaignStatus: (_c: string, p: AdsTarget & { campaign: string }) =>
      run(p.customer, GAQL.campaignStatus(p.campaign), 1, toCampaign),
    campaigns: ranged(GAQL.campaigns, toCampaign),
    adGroups: ranged(GAQL.adGroups, toAdGroup),
    keywords: ranged(GAQL.keywords, toKeyword),
    searchTerms: ranged(GAQL.searchTerms, toTerm),
    /** Spend and conversions by day, by campaign and in total. */
    daily: async (_c: string, p: AdsRange) => {
      const r: any = await ranged(GAQL.daily, toDay)(_c, p);
      return r.ok ? { ...r, byDay: byDay(r.items) } : r;
    },
  };
}
