// Snapchat's stats answer into `AdSpendRow`. Source, read 2026-12-10
// (developers.snap.com/marketing-api/Ads-API/measurement): an ad
// account's `stats` with `breakdown=campaign` and `granularity=DAY`
// returns `timeseries_stats[].timeseries_stat.breakdown_stats.
// campaign[]`, each with `timeseries[]` of `{start_time, stats}`;
// `spend` is in micro-currency of the account (a millionth), `swipes`
// are the clicks, and `conversion_purchases` is the purchases
// Snapchat counted (its other conversion events are not summed, and
// that is said in the read). A day starts at the account's own
// midnight, so the day is the first ten characters of `start_time`.
// A figure Snapchat leaves out is `null`, never 0.
import {
  adSpendCheck, adSpendCount, adSpendNumber, type AdSpendRow,
} from "@payroll/contract";
import type { Json } from "./api";

export type NotRead = { what: string; why: string };
export const AD_FIELDS = ["impressions", "swipes", "spend",
  "conversion_purchases"];
const MICRO = 1_000_000;

function one(c: Json, t: Json, currency: string,
  names: Map<string, string>, notRead: NotRead[]): AdSpendRow | undefined {
  const date = typeof t?.start_time === "string"
    ? t.start_time.slice(0, 10) : undefined;
  const micro = adSpendNumber(t?.stats?.spend);
  if (!date || micro === undefined) {
    notRead.push({ what: `spend of campaign ${c.id} on ${date ?? "?"}`,
      why: "Snapchat gave no spend for it" });
    return undefined;
  }
  const k = adSpendCheck({ date, platform: "snapchat", campaignId: c.id,
    campaignName: names.get(c.id) ?? "", spend: micro / MICRO, currency,
    impressions: adSpendCount(t.stats.impressions),
    clicks: adSpendCount(t.stats.swipes),
    conversions: adSpendCount(t.stats.conversion_purchases) });
  if (!k.ok) notRead.push({ what: `row of campaign ${c.id} on ${date}`,
    why: k.why });
  return k.ok ? k.row : undefined;
}

/** The rows of one answer; every campaign's days. */
export function snapchatAdRows(answer: Json, currency: string,
  names: Map<string, string>, notRead: NotRead[]): AdSpendRow[] {
  const out: AdSpendRow[] = [];
  for (const s of answer?.timeseries_stats ?? []) {
    const camps = s?.timeseries_stat?.breakdown_stats?.campaign;
    for (const c of Array.isArray(camps) ? camps : []) {
      for (const t of Array.isArray(c?.timeseries) ? c.timeseries : []) {
        const r = one(c, t, currency, names, notRead);
        if (r) out.push(r);
      }
    }
  }
  return out;
}

/** The id and name of each campaign in a list answer. */
export function campaignNames(answer: Json, into: Map<string, string>) {
  for (const x of Array.isArray(answer?.campaigns) ? answer.campaigns
    : []) {
    const c = x?.campaign;
    if (typeof c?.id === "string" && typeof c?.name === "string") {
      into.set(c.id, c.name.slice(0, 300));
    }
  }
}
