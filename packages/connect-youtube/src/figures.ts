// What the account's own figures look like, from the Analytics API's
// reports.query and channel-reports pages and the Data API's videos,
// channels and playlistItems pages (read 2026-12-07). A figure the
// platform did not give is left out and named in `notRead`; it is
// never 0.
import { marketingOk } from "@payroll/marketing/marketing";
import { isCursor, isId, send, type Ans, type Json } from "./call";
import { daysBetween } from "./days";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import type { Session } from "./session";

export type NotRead = { what: string; why: string };
/** The metrics of the time-based channel report (channel-reports page). */
export const DAY_METRICS = ["views", "estimatedMinutesWatched",
  "averageViewDuration", "likes", "comments", "shares",
  "subscribersGained", "subscribersLost"] as const;
const who = (client: string) => ({ client, platform: PLATFORM });
const num = (v: unknown): number | undefined =>
  v === null || v === undefined || v === "" || Number.isNaN(Number(v))
    ? undefined : Number(v);

/** Each day's figures; days with no row are named. */
export async function accountDays(ctx: YtCtx, client: string, token: string,
  from: string, to: string, only?: readonly string[]):
  Ans<{ days: Json[]; notRead: NotRead[] }> {
  const metrics = only?.length ? only : DAY_METRICS;
  const r = await send(ctx, who(client), token, { method: "GET",
    url: `${HOST.analytics}/reports`, query: { ids: "channel==MINE",
      startDate: from, endDate: to, dimensions: "day", sort: "day",
      metrics: metrics.join(",") } });
  if (!r.ok) return r;
  const head: string[] = (r.json.columnHeaders ?? []).map(
    (h: Json) => String(h.name));
  const rows: unknown[][] = Array.isArray(r.json.rows) ? r.json.rows : [];
  const notRead: NotRead[] = [];
  const days = rows.map((row) => {
    const d: Json = { day: String(row[head.indexOf("day")]) };
    head.forEach((name, i) => {
      if (name === "day") return;
      const v = num(row[i]);
      if (v === undefined) notRead.push({ what: `${name} on ${d.day}`,
        why: "the report gave no value" });
      else d[name] = v;
    });
    return d;
  });
  const have = new Set(days.map((d) => d.day));
  const gone = daysBetween(from, to).filter((d) => !have.has(d));
  if (gone.length) notRead.push({ what: `days ${gone.join(", ")}`,
    why: "the report returned no row (data runs only to the last day "
      + "for which all metrics are available)" });
  return marketingOk({ days, notRead });
}

/** The channel's totals (1 unit). */
export async function totals(ctx: YtCtx, client: string, token: string,
  s: Session): Ans<{ totals: Json; notRead: NotRead[] }> {
  const r = await send(ctx, who(client), token, { method: "GET",
    url: `${HOST.data}/channels`, query: { part: "statistics",
      id: s.channel } });
  if (!r.ok) return r;
  const st: Json = r.json.items?.[0]?.statistics ?? {};
  const out: Json = {}, notRead: NotRead[] = [];
  const pick = (k: string, hidden = false) => {
    const v = hidden ? undefined : num(st[k]);
    if (v === undefined) notRead.push({ what: k, why: hidden
      ? "the channel hides its subscriber count" : "not given" });
    else out[k] = v;
  };
  pick("subscriberCount", st.hiddenSubscriberCount === true);
  pick("viewCount"); pick("videoCount");
  return marketingOk({ totals: out, notRead });
}

/** The ids of the latest uploads, newest looked at first as the
 * playlist gives them; at most `max`. `more` says some were left. */
async function uploadIds(ctx: YtCtx, client: string, token: string,
  s: Session, max: number): Ans<{ ids: string[]; more: boolean }> {
  const ids: string[] = [];
  let page: string | undefined, cut = false;
  for (let i = 0; i < 4 && ids.length < max; i++) {
    const r = await send(ctx, who(client), token, { method: "GET",
      url: `${HOST.data}/playlistItems`, query: { part: "snippet",
        playlistId: s.uploads, maxResults: 50,
        ...(page ? { pageToken: page } : {}) } });
    if (!r.ok) return r;
    for (const it of (r.json.items ?? []) as Json[]) {
      const v = it.snippet?.resourceId?.videoId;
      if (!isId(v)) continue;
      if (ids.length < max) ids.push(v); else cut = true;
    }
    page = isCursor(r.json.nextPageToken) ? r.json.nextPageToken
      : undefined;
    if (!page) return marketingOk({ ids, more: cut });
  }
  return marketingOk({ ids, more: true });
}

/** Each recent video's own figures, inside the days asked (1 unit a
 * call of up to 50 videos). */
export async function videoFigures(ctx: YtCtx, client: string,
  token: string, s: Session, from: string, to: string, max: number):
  Ans<{ posts: Json[]; notRead: NotRead[]; complete: boolean }> {
  const u = await uploadIds(ctx, client, token, s, max);
  if (!u.ok) return u;
  const posts: Json[] = [], notRead: NotRead[] = [];
  for (let i = 0; i < u.ids.length; i += 50) {
    const r = await send(ctx, who(client), token, { method: "GET",
      url: `${HOST.data}/videos`, query: { part: "snippet,statistics,"
        + "contentDetails", id: u.ids.slice(i, i + 50).join(",") } });
    if (!r.ok) return r;
    for (const v of (r.json.items ?? []) as Json[]) {
      const at = String(v.snippet?.publishedAt ?? "");
      const day = at.slice(0, 10);
      if (!isId(v.id) || day < from || day > to) continue;
      const p: Json = { id: v.id, title: String(v.snippet?.title ?? ""),
        publishedAt: at, duration: v.contentDetails?.duration };
      const notGiven: string[] = [];
      for (const k of ["viewCount", "likeCount", "commentCount"]) {
        const n = num(v.statistics?.[k]);
        if (n === undefined) notGiven.push(k); else p[k] = n;
      }
      p.notGiven = notGiven;
      notGiven.forEach((k) => notRead.push({ what: `${k} of ${v.id}`,
        why: "not given by the platform (a count the owner hides, or "
          + "none yet)" }));
      posts.push(p);
    }
  }
  return marketingOk({ posts, notRead, complete: !u.more });
}
