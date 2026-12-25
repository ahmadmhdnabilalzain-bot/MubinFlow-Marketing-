// The public figures port through one data provider (ScrapeCreators,
// its own API): a few GET calls for TikTok, Facebook, Instagram,
// LinkedIn companies, YouTube, X and Snapchat, off unless a key is
// stored. A run is bounded and refused before it
// starts if it would pass a bound. Nothing is downloaded here.
import { CREDIT_MICROS, ENDPOINTS, READ_AT, type Role, type Served }
  from "./endpoints";
import { fetchHttp } from "./http";
import { openToken } from "./keys";
import { addressOf, exactCount, isPrivate, mapAccount, mapPost, postTime }
  from "./map";
import { readFeed } from "./page";
import { caller, DEFAULTS, CALL_MS, overLine, plan, pos, type Caller,
  type PublicRefusal } from "./run";
import {
  MarketingPublicAccount, MarketingPublicPost,
  marketingPublicHandleOf, type MarketingPlatform,
} from "@payroll/contract";
import type { MarketingPublicFigures } from "@payroll/marketing/marketing";
import type { PublicProviderOptions } from "./types";

export type { PublicRefusal } from "./run";
export type { PublicProviderOptions, Bounds, Http, HttpRequest,
  HttpResponse, KeyConfig }
  from "./types";
export { ENDPOINTS } from "./endpoints";
export { fetchHttp } from "./http";

const SERVED = new Set<string>(Object.keys(ENDPOINTS));
/** X gives its popular posts, not its latest: how often it posts and
 * when it last did cannot be read there. */
const POPULAR = { what: "the latest posts and their dates",
  why: "X shows only the account's most popular posts" };
const HANDLE = /^[A-Za-z0-9._-]{1,80}$/;
const bad = (code: PublicRefusal["code"], message: string):
PublicRefusal => ({ ok: false, code, message });
type Who = { platform: MarketingPlatform; handle: string };

function check(q: Who) {
  if (!SERVED.has(q.platform)) return bad("not-offered",
    `${q.platform} is not offered by this provider`);
  const handle = marketingPublicHandleOf(q.handle);
  if (!HANDLE.test(handle)) return bad("invalid-input",
    "the handle must be 1 to 80 letters, digits, dots, dashes or "
    + "underscores");
  return { platform: q.platform as Served, handle };
}

/** The port, and what its runs may have cost so far. */
export type PublicProvider = MarketingPublicFigures & {
  /** Micro-dollars the runs so far could have cost, by the price
   * table and the vendor's `credits_charged` (a bound, not an
   * invoice). */
  spentMicros(): number;
};

export function createPublicProvider(o: PublicProviderOptions):
PublicProvider {
  const http = o.http ?? fetchHttp;
  const b = o.bounds ?? {};
  let spent = 0;
  const over = overLine(o);
  const ms = pos(b.timeoutMs, DEFAULTS.timeoutMs);
  const maxBytes = pos(b.maxBytes, DEFAULTS.maxBytes);

  /** Plans, reserves and opens the key; then runs `work`, which
   * returns what was really spent. */
  async function go<R extends { ok: boolean; micros: number }>(
    p: Served, role: Role, n: number, client: string,
    work: (c: Caller, readAt: string) => Promise<R>):
  Promise<Extract<R, { ok: true }> | PublicRefusal> {
    const t = await o.clock.now();
    if (!t.ok) return bad("provider-error", "the clock did not answer");
    const age = pos(o.maxPriceAgeDays, DEFAULTS.maxPriceAgeDays);
    const pl = plan(p, role, n, b, t.instant, age);
    if (!("pages" in pl)) return pl;
    // Reserved at once, before any await, so calls made together see
    // each other; settled to what the calls cost when they end.
    spent += pl.micros;
    const k = await openToken(o.keys);
    if (!k.ok) { spent -= pl.micros; return bad("not-connected", k.message); }
    const call = caller(http, k.token, o.keys.slot.name,
      Math.min(CALL_MS, ms), maxBytes, o.cacheMaxAge);
    const r = await work(call, t.instant);
    spent += r.micros - pl.micros;
    await over(client, spent);
    return r.ok ? r as Extract<R, { ok: true }>
      // A call that went out may be charged even when it is refused.
      : { ...bad((r as any).code, (r as any).message),
        micros: r.micros } as PublicRefusal;
  }
  return { spentMicros: () => spent,
    // Where the provider's key is stored; nothing is called.
    can: async (_c: unknown, p: string) =>
      SERVED.has(p) && (await openToken(o.keys)).ok,
    account: (c: string, q: Who) => account(c, q),
    posts: (c: string, q: Who & { since: string; max: number }) =>
      posts(c, q) } as PublicProvider;

  async function account(client: string, q: Who) {
    const c = check(q);
    if ("ok" in c) return c;
    const eps = ENDPOINTS[c.platform].account;
    const key = { handle: c.handle };
    const r = await go(c.platform, "account", 1, client, async (call,
      readAt) => {
      const byUrl = c.platform === "facebook" || c.platform === "linkedin";
      const main = await call(eps[0]!, byUrl
        ? { url: addressOf(c.platform, c.handle) } : key);
      if (!main.ok) return main;
      const count = eps[1] ? await call(eps[1], key) : undefined;
      return { ok: true as const, body: main.body, readAt,
        count: count?.ok ? exactCount(count.body) : undefined,
        micros: main.micros + (count?.micros ?? 0) };
    });
    if (!r.ok) return r;
    if (isPrivate(r.body)) {
      return { ...bad("not-offered", `a private account on ${c.platform}: `
        + "nothing of it is read; ask the client"), micros: r.micros };
    }
    const a = mapAccount({ ...c, readAt: r.readAt }, r.body, r.count);
    if (!a) return bad("not-found",
      `${c.platform} gave no account for the handle`);
    const ok = MarketingPublicAccount.safeParse(a);
    return ok.success ? { ok: true as const, account: ok.data,
      micros: r.micros }
      : bad("provider-error", "the account did not fit the record; "
        + "kept nothing");
  }

  async function posts(client: string,
    q: Who & { since: string; max: number }) {
    const c = check(q);
    if ("ok" in c) return c;
    const since = Date.parse(q.since);
    const yr = new Date(since).getUTCFullYear();
    if (Number.isNaN(since) || yr < 2000 || yr > 2100) return bad(
      "invalid-input", "since is not a date from 2000 to 2100");
    const feed = ENDPOINTS[c.platform].posts;
    if (!feed) return bad("not-offered",
      `${c.platform} posts are not offered by this provider`);
    const r = await go(c.platform, "posts", q.max, client, async (call,
      readAt) => {
      const n = Math.ceil(q.max / feed.pageSize);
      const f = await readFeed(call, c.platform, c.handle,
        addressOf(c.platform, c.handle), since, n, Date.now() + ms);
      return { ...f, readAt };
    });
    if (!r.ok) return r;
    const out = shape({ ...c, readAt: r.readAt }, r.items, since, q.max,
      r.complete);
    return { ...out, micros: r.micros, ...(c.platform === "x"
      ? { complete: false, notRead: [POPULAR, ...out.notRead] } : {}) };
  }
}

/** The feed's items as records: since, no repeats, at most `max`. */
function shape(ctx: { platform: Served; handle: string; readAt: string },
  items: object[], since: number, max: number, complete: boolean) {
  const p = ctx.platform;
  const kept = items.filter((i) => Date.parse(postTime(p, i) ?? "")
    >= since);
  const mapped = kept.slice(0, max).map((i) => mapPost(ctx, i)).filter(
    (x): x is MarketingPublicPost => x !== undefined);
  const posts = mapped.flatMap((x) => {
    const v = MarketingPublicPost.safeParse(x);
    return v.success ? [v.data] : [];
  });
  const lost = kept.slice(0, max).length - posts.length;
  const cut = kept.length > max;
  return { ok: true as const, posts, complete: complete && !cut,
    notRead: [...(cut ? [{ what: `${kept.length - max} posts more than `
      + "asked", why: "the provider sent more than the bound; left out" }]
      : []),
    ...(lost === 0 ? [] : [{ what: `${lost} posts`, why: "did not fit "
      + "the post record (an id or an address)" }])] };
}

export { CREDIT_MICROS, READ_AT };

export { createTrendReader } from "./trend-read";
export type { TrendQuery, TrendRead } from "./trend-read";
export type { TrendPost, TrendNews } from "./trend-map";
export { TREND_ENDPOINTS } from "./trend-endpoints";
