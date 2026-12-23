// The trend reader: tags, sounds, the region's feed and news
// results, by the same key path, caller and bounds as the figures
// port (run.ts, keys.ts). Off unless a key is stored; a read is
// refused before it starts when its worst-case pages pass a bound.
import { ageDays, CREDIT_MICROS } from "./endpoints";
import { fetchHttp } from "./http";
import { openToken } from "./keys";
import { caller, DEFAULTS, CALL_MS, pos, refuse, type PublicRefusal }
  from "./run";
import { TREND_ENDPOINTS, TREND_MAX_PAGES, TREND_READ_AT,
  type TrendKind } from "./trend-endpoints";
import { trendNewsOf, trendNext, trendPostsOf, type TrendNews,
  type TrendPost } from "./trend-map";
import type { PublicProviderOptions } from "./types";

export type TrendQuery = { kind: TrendKind; term: string;
  /** Two letters; the feed needs it, news may use it. */
  region?: string; pages?: number };
export type TrendRead = { ok: true; kind: TrendKind; term: string;
  readAt: string; posts: TrendPost[]; news: TrendNews[];
  /** True only when the vendor said there was no more. */
  complete: boolean; notRead: { what: string; why: string }[] };

const TERM = /^[\p{L}\p{N}_ .'-]{1,80}$/u;
const REGION = /^[A-Za-z]{2}$/;
const strip = (t: string) => t.trim().replace(/^[#]/, "");

export function createTrendReader(o: PublicProviderOptions) {
  const http = o.http ?? fetchHttp;
  const b = o.bounds ?? {};
  let spent = 0;
  const ms = pos(b.timeoutMs, DEFAULTS.timeoutMs);
  return { spentMicros: () => spent, read };

  async function read(q: TrendQuery): Promise<TrendRead | PublicRefusal> {
    const term = q.kind === "feed" ? "" : strip(q.term);
    if (q.kind !== "feed" && !TERM.test(term)) return refuse(
      "invalid-input", "the term must be 1 to 80 letters, digits or "
      + "spaces");
    const region = (q.region ?? "").toUpperCase();
    if ((q.kind === "feed" || region) && !REGION.test(region)) {
      return refuse("invalid-input", "the region must be two letters");
    }
    const pages = Math.min(TREND_MAX_PAGES, pos(q.pages, 1));
    const ep = TREND_ENDPOINTS[q.kind];
    const t = await o.clock.now();
    if (!t.ok) return refuse("provider-error", "the clock did not answer");
    const age = ageDays(TREND_READ_AT, t.instant);
    if (!(age >= 0 && age <= pos(o.maxPriceAgeDays,
      DEFAULTS.maxPriceAgeDays))) return refuse("provider-error",
      `price-stale: the trend price table was read on ${TREND_READ_AT}`);
    const micros = pages * ep.credits * CREDIT_MICROS;
    const run = pos(b.maxRunMicros, DEFAULTS.maxRunMicros);
    const total = pos(b.maxTotalMicros, DEFAULTS.maxTotalMicros);
    if (micros > run || spent + micros > total) return refuse(
      "provider-error", `over-bound: the read could cost up to ${micros}`
      + ` micro-dollars; the run bound is ${run}, the total ${total}`);
    spent += micros; // reserved before any await
    const k = await openToken(o.keys);
    if (!k.ok) { spent -= micros; return refuse("not-connected",
      k.message); }
    const call = caller(http, k.token, o.keys.slot.name,
      Math.min(CALL_MS, ms), pos(b.maxBytes, DEFAULTS.maxBytes),
      o.cacheMaxAge);
    return page(q.kind, term, region, pages, micros, call, t.instant);
  }

  async function page(kind: TrendKind, term: string, region: string,
    pages: number, reserved: number, call: ReturnType<typeof caller>,
    readAt: string): Promise<TrendRead | PublicRefusal> {
    const ep = TREND_ENDPOINTS[kind];
    const seen = new Set<string>();
    const posts: TrendPost[] = [], news: TrendNews[] = [];
    let cursor: string | undefined, used = 0, lost = 0, end = false;
    for (let n = 0; n < pages && !end; n++) {
      const params: Record<string, string> = { [ep.param]:
        kind === "feed" ? region : term };
      if (kind === "news" && region) params.region = region;
      if (cursor && ep.cursor) params[ep.cursor] = cursor;
      const r = await call(ep, params);
      used += r.micros;
      if (!r.ok) {
        if (posts.length + news.length === 0) {
          spent += used - reserved; return r;
        }
        break;
      }
      const m = kind === "news" ? { posts: [], lost: 0 }
        : trendPostsOf(r.body);
      lost += m.lost;
      posts.push(...m.posts.filter((p) => !seen.has(p.id)
        && seen.add(p.id)));
      if (kind === "news") news.push(...trendNewsOf(r.body));
      cursor = trendNext(r.body);
      end = !cursor || !ep.cursor;
    }
    spent += used - reserved;
    return { ok: true, kind, term, readAt, posts, news,
      complete: end && pages > 0, notRead: [...(lost === 0 ? [] : [{
        what: `${lost} posts`, why: "no id, time or creator given" }])] };
  }
}
