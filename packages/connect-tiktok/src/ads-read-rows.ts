// TikTok's report rows into `AdSpendRow`. Source, read 2026-12-10:
// "Run a synchronous report" (business-api.tiktok.com/portal/docs/
// run-a-synchronous-report/v2.0): each list item has `dimensions`
// (`campaign_id`, `stat_time_day`) and `metrics` as strings; money is
// in the account's currency in major units; a figure that cannot be
// given comes back as `-`. A row that fails the shape is left out and
// named in `notRead`; a figure not given is `null`, never 0.
import {
  adSpendCheck, adSpendCount, adSpendNumber, type AdSpendRow,
} from "@payroll/contract";
import type { Json } from "./api";

export type NotRead = { what: string; why: string };
/** The metrics asked for; `currency` keeps money from being guessed. */
export const AD_METRICS = ["campaign_name", "spend", "impressions",
  "clicks", "conversion", "currency"] as const;

/** `2026-12-02` or `2026-12-02 00:00:00` to the day. */
const dayOf = (v: unknown) => typeof v === "string"
  && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : undefined;

function one(item: Json, notRead: NotRead[]): AdSpendRow | undefined {
  const d = item?.dimensions ?? {}, m = item?.metrics ?? {};
  const where = `campaign ${d.campaign_id} on ${d.stat_time_day}`;
  const spend = adSpendNumber(m.spend);
  const date = dayOf(d.stat_time_day), id = d.campaign_id ?? m.campaign_id;
  if (spend === undefined || !date || !id) {
    notRead.push({ what: `spend of ${where}`, why: "TikTok gave no "
      + "figure for it" });
    return undefined;
  }
  const checked = adSpendCheck({ date, platform: "tiktok",
    campaignId: String(id), campaignName: typeof m.campaign_name
    === "string" && m.campaign_name !== "-" ? m.campaign_name : "",
    spend, currency: typeof m.currency === "string" ? m.currency
      .toUpperCase() : "", impressions: adSpendCount(m.impressions),
    clicks: adSpendCount(m.clicks), conversions: adSpendCount(
      m.conversion) });
  if (!checked.ok) notRead.push({ what: `row of ${where}`,
    why: checked.why });
  return checked.ok ? checked.row : undefined;
}

/** The rows of one page of a report. */
export function tiktokAdRows(list: unknown, notRead: NotRead[]):
  AdSpendRow[] {
  const out: AdSpendRow[] = [];
  for (const item of Array.isArray(list) ? list : []) {
    const r = one(item as Json, notRead);
    if (r) out.push(r);
  }
  return out;
}
