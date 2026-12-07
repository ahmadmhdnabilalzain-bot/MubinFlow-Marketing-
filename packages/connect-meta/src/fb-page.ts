// A Facebook Page's figures by day, from the Page Insights page, with
// a Page access token. The metrics are the ones the page names as the
// replacements for those it withdrew (deprecated-metrics page).
import { marketingOk } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { daysBetween, minusDays, startOf } from "./days";
import { graph, type Ans, type Json, type Who } from "./graph";
import type { Day, NotRead } from "./ig-account";

export const FB_METRICS = ["page_total_media_view_unique",
  "page_media_view", "page_follows"] as const;

/** Old names beside the new, as the deprecated-metrics page gives. */
export const FB_RENAMED = [
  { current: "page_total_media_view_unique",
    was: ["page_impressions_unique"],
    note: "page_impressions_unique ended for all versions on 15 June "
      + "2025" },
  { current: "page_media_view", was: ["page_impressions"],
    note: "page_impressions ended for all versions on 15 November 2025" },
  { current: "page_follows", was: ["page_fans"],
    note: "page_fans ended for all versions on 15 November 2025" },
];

const query = (from: string, to: string, ms: readonly string[]) => ({
  metric: ms.join(","), period: "day", since: startOf(from),
  until: startOf(to) + 86_399 });

/** One metric's values into the days map: the first `end_time` is the
 * day after `since`, so each value belongs to the day before it. */
function fold(into: Map<string, Record<string, number>>, json: Json) {
  for (const m of (Array.isArray(json.data) ? json.data : []) as Json[]) {
    if (m?.period !== "day") continue;
    for (const v of (m.values ?? []) as Json[]) {
      if (typeof v?.value !== "number" || !v.end_time) continue;
      const day = minusDays(String(v.end_time).slice(0, 10), 1);
      into.set(day, { ...into.get(day), [m.name]: v.value });
    }
  }
}

/** The days' figures of a Page. */
export async function pageDays(ctx: MetaCtx, w: Who, pageToken: string,
  page: string, from: string, to: string):
  Ans<{ days: Day[]; notRead: NotRead[] }> {
  const into = new Map<string, Record<string, number>>();
  const notRead: NotRead[] = [];
  let r = await graph(ctx, w, pageToken, `${page}/insights`,
    query(from, to, FB_METRICS));
  if (r.ok) fold(into, r.json);
  else if (r.code !== "platform-error") return r;
  else {
    for (const m of FB_METRICS) {
      r = await graph(ctx, w, pageToken, `${page}/insights`,
        query(from, to, [m]));
      if (r.ok) fold(into, r.json);
      else if (r.code === "platform-error") {
        notRead.push({ what: `${m}, by day`, why: r.message });
      } else return r;
    }
  }
  const days = daysBetween(from, to).map((day) =>
    ({ day, figures: into.get(day) ?? {} }));
  return marketingOk({ days, notRead });
}
