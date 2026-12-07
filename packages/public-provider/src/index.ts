// The public figures port through one data provider (Apify): an
// actor run for TikTok, Facebook and Instagram, off unless a token is
// stored. A run is bounded and refused before it starts if it would
// pass a bound. Nothing is downloaded here.
import { ACTORS, ageDays, type Served } from "./actors";
import { fetchHttp } from "./http";
import { openToken } from "./keys";
import { addressOf, itemError, mapAccount, mapPost } from "./map";
import { DEFAULTS, execute, plan, pos } from "./run";
import {
  MarketingPublicAccount, MarketingPublicPost,
  marketingPublicHandleOf, type MarketingPlatform,
} from "@payroll/contract";
import type { MarketingPublicFigures } from "@payroll/marketing/marketing";
import type { PublicRefusal } from "./run";
import type { PublicProviderOptions } from "./types";

export type { PublicRefusal } from "./run";
export type { PublicProviderOptions, Bounds, Http, HttpRequest,
  HttpResponse, KeyConfig }
  from "./types";
export { ACTORS } from "./actors";
export { fetchHttp } from "./http";

const SERVED = new Set<string>(["tiktok", "instagram", "facebook"]);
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

const day = (iso: string) => iso.slice(0, 10);

function inputs(p: Served, h: string, role: "account" | "posts",
  n: number, since?: string): object {
  if (p === "tiktok") return { profiles: [h], resultsPerPage: n,
    profileScrapeSections: ["videos"], profileSorting: "latest",
    ...(since ? { oldestPostDateUnified: since } : {}) };
  if (p === "instagram") return role === "account" ? { usernames: [h] }
    : { username: [h], resultsLimit: n,
      ...(since ? { onlyPostsNewerThan: since } : {}) };
  const startUrls = [{ url: addressOf("facebook", h) }];
  return role === "account" ? { startUrls }
    : { startUrls, resultsLimit: n,
      ...(since ? { onlyPostsNewerThan: since } : {}) };
}

/** The port, and what its runs may have cost so far. */
export type PublicProvider = MarketingPublicFigures & {
  /** Micro-dollars the runs so far could have cost, by the price
   * table (a bound, not an invoice). */
  spentMicros(): number;
};

export function createPublicProvider(o: PublicProviderOptions):
PublicProvider {
  const http = o.http ?? fetchHttp;
  const b = o.bounds ?? {};
  let spent = 0;
  const ms = pos(b.timeoutMs, DEFAULTS.timeoutMs);
  const maxBytes = pos(b.maxBytes, DEFAULTS.maxBytes);

  async function go(p: Served, role: "account" | "posts", input: object,
    n: number) {
    const t = await o.clock.now();
    if (!t.ok) return bad("provider-error", "the clock did not answer");
    const pl = plan(p, role, input, n, b, t.instant,
      pos(o.maxPriceAgeDays, DEFAULTS.maxPriceAgeDays), spent);
    if (!("actor" in pl)) return pl;
    // Reserved at once, before any await, so calls made together see
    // each other; given back if nothing was charged.
    spent += pl.micros;
    const give = () => { spent -= pl.micros; };
    const k = await openToken(o.keys);
    if (!k.ok) { give(); return bad("not-connected", k.message); }
    const r = await execute(http, k.token, pl, o.keys.slot.name, ms,
      maxBytes);
    if (!r.ok) {
      if (["not-connected", "invalid-input", "rate-limited"]
        .includes(r.code)) give();
      return r;
    }
    const e = itemError(p, r.items as object[]);
    return e ? bad(e.code, e.message)
      : { ok: true as const, items: r.items as object[],
        readAt: t.instant, extra: r.extra };
  }
  /** What the actor sent beyond what was asked is named, not read. */
  const extra = (n: number) => n > 0 ? [{ what: `${n} posts more than `
    + "asked", why: "the actor sent more than the bound; left out" }] : [];

  return {
    spentMicros: () => spent,
    // Where the data provider's token is stored; nothing is called.
    can: async (_c, p) => SERVED.has(p) && (await openToken(o.keys)).ok,
    async account(_client, q) {
      const c = check(q);
      if ("ok" in c) return c;
      const r = await go(c.platform, "account",
        inputs(c.platform, c.handle, "account", 1), 1);
      if (!("items" in r)) return r;
      const a = mapAccount({ ...c, readAt: r.readAt }, r.items);
      if (!a) return bad("not-found",
        `${c.platform} gave no account for the handle`);
      const ok = MarketingPublicAccount.safeParse(a);
      return ok.success ? { ok: true, account: ok.data }
        : bad("provider-error", "the account did not fit the record; "
          + "kept nothing");
    },
    async posts(_client, q) {
      const c = check(q);
      if ("ok" in c) return c;
      const since = Date.parse(q.since);
      const yr = new Date(since).getUTCFullYear();
      if (Number.isNaN(since) || yr < 2000 || yr > 2100) return bad(
        "invalid-input", "since is not a date from 2000 to 2100");
      const r = await go(c.platform, "posts", inputs(c.platform, c.handle,
        "posts", q.max, day(new Date(since).toISOString())), q.max);
      if (!("items" in r)) return r;
      const ctx = { ...c, readAt: r.readAt };
      const mapped = r.items.map((i) => mapPost(ctx, i)).filter(
        (x): x is MarketingPublicPost => x !== undefined
          && Date.parse(x.postedAt) >= since);
      const posts = mapped.flatMap((x) => {
        const v = MarketingPublicPost.safeParse(x);
        return v.success ? [v.data] : [];
      });
      const lost = mapped.length - posts.length;
      return { ok: true, posts, complete: r.items.length < q.max
        && r.extra === 0, notRead: [...extra(r.extra),
        ...(lost === 0 ? [] : [{ what: `${lost} posts`, why: "did not "
          + "fit the post record (an id or an address)" }])] };
    },
  };
}
