// Rows from Google Ads into plain records. What Google answers is
// data and untrusted: text is cleaned and bounded, numbers are
// checked. A JSON answer holds int64 as text and leaves out a zero.
import { clean } from "./clean";

const s = (v: unknown, n = 200) => clean(v, n);

/** A count from a number or digit text; absent is zero. */
export function count(v: unknown): number {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : 0;
}

export type Figures = { costMicros: number; cost: number;
  impressions: number; clicks: number; conversions: number;
  conversionValue: number };

export function figures(m: any): Figures {
  const costMicros = count(m?.costMicros);
  return { costMicros, cost: costMicros / 1e6,
    impressions: count(m?.impressions), clicks: count(m?.clicks),
    conversions: count(m?.conversions),
    conversionValue: count(m?.conversionsValue) };
}

const money = (v: unknown) => count(v) / 1e6;
const cur = (r: any) => s(r?.customer?.currencyCode, 3);

export const toClient = (r: any) => ({ id: s(r?.customerClient?.id, 20),
  name: s(r?.customerClient?.descriptiveName),
  level: count(r?.customerClient?.level),
  manager: r?.customerClient?.manager === true,
  status: s(r?.customerClient?.status, 30),
  currency: s(r?.customerClient?.currencyCode, 3),
  timeZone: s(r?.customerClient?.timeZone, 60) });

export const toCampaign = (r: any) => ({ id: s(r?.campaign?.id, 20),
  name: s(r?.campaign?.name), status: s(r?.campaign?.status, 30),
  channel: s(r?.campaign?.advertisingChannelType, 40),
  bidding: s(r?.campaign?.biddingStrategyType, 40),
  dailyBudget: money(r?.campaignBudget?.amountMicros),
  currency: cur(r), ...figures(r?.metrics) });

export const toAdGroup = (r: any) => ({ id: s(r?.adGroup?.id, 20),
  name: s(r?.adGroup?.name), status: s(r?.adGroup?.status, 30),
  type: s(r?.adGroup?.type, 40), campaignId: s(r?.campaign?.id, 20),
  cpcBid: money(r?.adGroup?.cpcBidMicros), currency: cur(r),
  ...figures(r?.metrics) });

export const toKeyword = (r: any) => ({
  id: s(r?.adGroupCriterion?.criterionId, 20),
  text: s(r?.adGroupCriterion?.keyword?.text, 80),
  match: s(r?.adGroupCriterion?.keyword?.matchType, 20),
  status: s(r?.adGroupCriterion?.status, 30),
  negative: r?.adGroupCriterion?.negative === true,
  adGroupId: s(r?.adGroup?.id, 20), campaignId: s(r?.campaign?.id, 20),
  currency: cur(r), ...figures(r?.metrics) });

export const toTerm = (r: any) => ({
  term: s(r?.searchTermView?.searchTerm, 200),
  status: s(r?.searchTermView?.status, 30),
  campaignId: s(r?.campaign?.id, 20), adGroupId: s(r?.adGroup?.id, 20),
  currency: cur(r), ...figures(r?.metrics) });

export const toDay = (r: any) => ({ date: s(r?.segments?.date, 10),
  campaignId: s(r?.campaign?.id, 20), campaignName: s(r?.campaign?.name),
  currency: cur(r), ...figures(r?.metrics) });

type Day = ReturnType<typeof toDay>;

/** Account totals by day, summed in whole micros (never floats). */
export function byDay(rows: Day[]) {
  const m = new Map<string, Figures & { date: string }>();
  for (const r of rows) {
    const t = m.get(r.date) ?? { date: r.date, ...figures({}) };
    t.costMicros += r.costMicros;
    t.impressions += r.impressions; t.clicks += r.clicks;
    t.conversions += r.conversions;
    t.conversionValue += r.conversionValue;
    t.cost = t.costMicros / 1e6;
    m.set(r.date, t);
  }
  return [...m.values()].sort((a, b) => a.date.localeCompare(b.date));
}
