// The Instagram account's figures by day, from the Account Insights
// page: one call for each day, the metrics the page lists as `day`
// and `total_value`, under the names it gives today.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { daysBetween, startOf } from "./days";
import { graph, type Ans, type Json, type Who } from "./graph";

export type NotRead = { what: string; why: string };
export type Day = { day: string; figures: Record<string, number> };

/** The metrics asked for, by their current names. */
export const DAY_METRICS = ["reach", "views", "accounts_engaged",
  "total_interactions", "follows_and_unfollows",
  "profile_links_taps"] as const;

/** Names the platform has changed, the old one beside the new. */
export const IG_RENAMED = [
  { current: "views", was: ["impressions"],
    note: "impressions withdrawn for all versions on 21 April 2025" },
  { current: "profile_links_taps", was: ["website_clicks",
    "phone_call_clicks", "get_direction_clicks", "email_contacts",
    "text_message_clicks"],
  note: "the five click metrics ended for all versions on 8 January 2025" },
];

/** Nothing replaces these on the Account Insights page. */
export const IG_GONE: NotRead[] = [{ what: "profile visits, by day",
  why: "profile_views ended on 8 January 2025 (changelog); the Account "
    + "Insights page lists no account-level replacement" }];

const query = (day: string, metrics: readonly string[]) => ({
  metric: metrics.join(","), metric_type: "total_value", period: "day",
  since: startOf(day), until: startOf(day) + 86_399 });

function figures(json: Json): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of (Array.isArray(json.data) ? json.data : []) as Json[]) {
    const v = m?.total_value?.value;
    if (typeof m?.name === "string" && typeof v === "number") out[m.name] = v;
  }
  return out;
}

/** Tries each metric alone on one day; those the platform refuses
 * come back with its words. */
async function sift(ctx: MetaCtx, w: Who, token: string, ig: string,
  day: string): Ans<{ good: string[]; refused: NotRead[] }> {
  const good: string[] = [], refused: NotRead[] = [];
  for (const m of DAY_METRICS) {
    const r = await graph(ctx, w, token, `${ig}/insights`, query(day, [m]));
    if (r.ok) good.push(m);
    else if (r.code === "platform-error") {
      refused.push({ what: `${m}, by day`, why: r.message });
    } else return r;
  }
  return marketingOk({ good, refused });
}

/** The days' figures; a metric the platform will not give is named in
 * `notRead`, a day with no data is absent, never 0. */
export async function accountDays(ctx: MetaCtx, w: Who, token: string,
  ig: string, from: string, to: string, only: readonly string[] =
  DAY_METRICS): Ans<{ days: Day[]; notRead: NotRead[] }> {
  let metrics = DAY_METRICS.filter((m) => only.includes(m)) as string[];
  const notRead: NotRead[] = [];
  const days: Day[] = [];
  for (const [i, day] of daysBetween(from, to).entries()) {
    let r = await graph(ctx, w, token, `${ig}/insights`,
      query(day, metrics));
    if (!r.ok && r.code === "platform-error" && i === 0) {
      const s = await sift(ctx, w, token, ig, day);
      if (!s.ok) return s;
      metrics = s.good; notRead.push(...s.refused);
      r = await graph(ctx, w, token, `${ig}/insights`, query(day, metrics));
    }
    if (!r.ok) return r;
    days.push({ day, figures: figures(r.json) });
  }
  return marketingOk({ days, notRead: [...notRead, ...gaps(days, metrics)] });
}

function gaps(days: Day[], metrics: string[]): NotRead[] {
  return metrics.flatMap((m) => {
    const n = days.filter((d) => d.figures[m] === undefined).length;
    return n === 0 ? [] : [{ what: `${m}, ${n} of ${days.length} days`,
      why: "Meta returned no data for those days (an empty set, not 0)" }];
  });
}
