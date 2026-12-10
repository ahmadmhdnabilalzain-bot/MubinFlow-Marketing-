// LinkedIn's `adAnalytics` rows into `AdSpendRow`. Source, read
// 2026-12-10 (learn.microsoft.com/linkedin/marketing/integrations/
// ads-reporting/ads-reporting): with `q=statistics`, `pivots=
// List(CAMPAIGN)` and `timeGranularity=DAILY` each element is one
// campaign on one day: `dateRange.start` {year,month,day},
// `pivotValues` [campaign URN], `impressions`, `clicks`,
// `externalWebsiteConversions`, and `costInLocalCurrency` as a
// string, in the ad account's currency (account page: `currency`).
// A field LinkedIn leaves out is `null`, never 0; a row with no cost
// or no campaign is left out and named.
import {
  adSpendCheck, adSpendCount, adSpendNumber, type AdSpendRow,
} from "@payroll/contract";
import type { Json } from "./api";

export type NotRead = { what: string; why: string };
/** The fields asked for (at most 20 are allowed). */
export const AD_FIELDS = ["dateRange", "pivotValues", "impressions",
  "clicks", "costInLocalCurrency", "externalWebsiteConversions"];

const CAMPAIGN = /^urn:li:sponsoredCampaign:(\d{1,20})$/;
const pad = (n: number) => String(n).padStart(2, "0");

function dayOf(e: Json): string | undefined {
  const s = e?.dateRange?.start;
  return Number.isInteger(s?.year) && Number.isInteger(s?.month)
    && Number.isInteger(s?.day)
    ? `${s.year}-${pad(s.month)}-${pad(s.day)}` : undefined;
}

function one(e: Json, currency: string, names: Map<string, string>,
  notRead: NotRead[]): AdSpendRow | undefined {
  const id = CAMPAIGN.exec(String(e?.pivotValues?.[0]))?.[1];
  const date = dayOf(e), spend = adSpendNumber(e?.costInLocalCurrency);
  if (!id || !date || spend === undefined) {
    notRead.push({ what: `spend of campaign ${id ?? "?"} on ${date ?? "?"}`,
      why: "LinkedIn gave no cost for it" });
    return undefined;
  }
  const c = adSpendCheck({ date, platform: "linkedin", campaignId: id,
    campaignName: names.get(id) ?? "", spend, currency,
    impressions: adSpendCount(e.impressions),
    clicks: adSpendCount(e.clicks),
    conversions: adSpendCount(e.externalWebsiteConversions) });
  if (!c.ok) notRead.push({ what: `row of campaign ${id} on ${date}`,
    why: c.why });
  return c.ok ? c.row : undefined;
}

/** The rows of one answer. */
export function linkedinAdRows(elements: unknown, currency: string,
  names: Map<string, string>, notRead: NotRead[]): AdSpendRow[] {
  const out: AdSpendRow[] = [];
  for (const e of Array.isArray(elements) ? elements : []) {
    const r = one(e as Json, currency, names, notRead);
    if (r) out.push(r);
  }
  return out;
}

/** The campaign ids an answer names, in a strict form. */
export const campaignIds = (elements: unknown): string[] => [...new Set(
  (Array.isArray(elements) ? elements : []).map((e: Json) =>
    CAMPAIGN.exec(String(e?.pivotValues?.[0]))?.[1])
    .filter((x): x is string => !!x))];

/** `(start:(year:Y,month:M,day:D),end:(...))`, as the page shows it. */
export const dateRange = (from: string, to: string) => {
  const p = (d: string) => `(year:${+d.slice(0, 4)},month:${
    +d.slice(5, 7)},day:${+d.slice(8, 10)})`;
  return `(start:${p(from)},end:${p(to)})`;
};
