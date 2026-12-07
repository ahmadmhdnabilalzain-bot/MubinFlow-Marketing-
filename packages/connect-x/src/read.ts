// The reading side: `readResults` and `read` (question `results`).
// From the users/me and user-timeline pages (read 2026-12-07): the
// account's counts and each post's public figures, as data. A figure
// X did not give is named in `notRead`, never 0. X's pages show no
// audience figures and no account figures by day: said, not guessed.
import { MarketingPlatformReadInput } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isCursor, isId, type Ans, type Json } from "./call";
import type { XCtx } from "./ctx";
import { dayBefore, daysBetween, isDay, minusDays } from "./days";
import { PAGE, READ_ON } from "./pages";
import { openSession } from "./session";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
type NotRead = { what: string; why: string };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const MAX_PAGES = 5, MAX_SPAN = 90;
const PAGE_SIZE = { min: 5, max: 100 };
/** The page names `retweet_count` in prose and `repost_count` in its
 * schema; both are read, and whichever came is shown as `reposts`. */
const FIGURES: [string, string[]][] = [["likes", ["like_count"]],
  ["replies", ["reply_count"]], ["reposts", ["repost_count",
    "retweet_count"]], ["quotes", ["quote_count"]],
  ["bookmarks", ["bookmark_count"]],
  ["impressions", ["impression_count"]]];
const COUNTS: [string, string][] = [["followers", "followers_count"],
  ["following", "following_count"], ["posts", "post_count"],
  ["listed", "listed_count"], ["likesGiven", "like_count"],
  ["media", "media_count"]];
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v)
  && v >= 0 ? v : undefined;

function pick(from: Json, map: [string, string[]][]) {
  const got: Record<string, number> = {}, miss: string[] = [];
  for (const [name, keys] of map) {
    const v = keys.map((k) => num(from?.[k])).find((n) => n !== undefined);
    if (v === undefined) miss.push(name); else got[name] = v;
  }
  return { got, miss };
}

async function posts(ctx: XCtx, client: string, token: string, id: string,
  from: string, to: string, max: number): Ans<{ posts: Json[];
  notRead: NotRead[]; complete: boolean }> {
  const out: Json[] = [], notRead: NotRead[] = [];
  let cursor: string | undefined, pages = 0;
  const size = Math.min(PAGE_SIZE.max, Math.max(PAGE_SIZE.min, max));
  while (pages++ < MAX_PAGES && out.length < max) {
    const r = await send(ctx, { client }, token, { method: "GET",
      path: `2/users/${id}/tweets`, query: { max_results: size,
        start_time: `${from}T00:00:00Z`,
        end_time: new Date(Date.parse(to) + 86_400_000).toISOString()
          .replace(/\.\d+Z$/, "Z"), "post.fields":
        "created_at,public_metrics",
        ...(cursor ? { pagination_token: cursor } : {}) } });
    if (!r.ok) return r;
    for (const t of (Array.isArray(r.json.data) ? r.json.data : [])
      .filter((x: Json) => isId(x.id)).slice(0, max - out.length)) {
      const f = pick(t.public_metrics ?? {}, FIGURES);
      out.push({ id: t.id, createdAt: t.created_at, ...f.got,
        ...(f.miss.length ? { notGiven: f.miss } : {}) });
      f.miss.forEach((m) => notRead.push({ what: `${m} of post ${t.id}`,
        why: "X did not give it" }));
    }
    const next = r.json.meta?.next_token;
    cursor = isCursor(next) ? next : undefined;
    if (!cursor) break;
  }
  return marketingOk({ posts: out, notRead, complete: !cursor });
}

async function results(ctx: XCtx, client: string, from: string, to: string,
  max: number) {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const s = o.session;
  const me = await send(ctx, { client }, s.user, { method: "GET",
    path: "2/users/me", query: { "user.fields": "public_metrics" } });
  if (!me.ok) return me;
  const c = pick(me.json.data?.public_metrics ?? {},
    COUNTS.map(([n, k]) => [n, [k]]));
  const p = await posts(ctx, client, s.user, s.id, from, to, max);
  if (!p.ok) return p;
  const now = await ctx.o.clock.now();
  const notRead: NotRead[] = [...c.miss.map((m) => ({ what: `account ${m}`,
    why: "X did not give it" })), ...p.notRead,
  { what: "audience figures", why: "no page read shows them" },
  { what: "account figures by day", why: "no page read shows them" }];
  return marketingOk({ answer: { asData: true as const, platform: "x" as const,
    data: { platform: "x", readAt: now.ok ? now.instant : null,
      span: { from, to }, source: { pages: [PAGE.me, PAGE.timeline,
        PAGE.metrics], readOn: READ_ON },
      account: { id: s.id, username: s.name, ...c.got },
      posts: p.posts, postsComplete: p.complete, notRead } } });
}

const spanOk = (from: unknown, to: unknown) =>
  !isDay(from) || !isDay(to) || from > to ? "platform or days"
    : daysBetween(from, to).length > MAX_SPAN
      ? `at most ${MAX_SPAN} days` : undefined;

/** The reading operations. */
export function xReads(ctx: XCtx): Reads {
  return {
    readResults: async (client, i) => {
      const e = spanOk(i?.from, i?.to);
      return e || i?.platform !== "x" ? bad(e ?? "platform")
        : results(ctx, client, i.from, i.to, 25);
    },
    read: async (client, input) => {
      // The contract's schema takes a platform of two characters or
      // more, so it refuses "x" itself; the rest of the question is
      // checked against it with a stand-in name for the platform.
      const who = (input as { platform?: unknown })?.platform;
      const p = marketingParse(MarketingPlatformReadInput, who === "x"
        ? { ...input, platform: "xx" } : input, "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (who !== "x") return bad("platform");
      if (v.question !== "results") return marketingRefuse(
        "operation-not-offered", v.question === "audiences"
          ? "no page read shows X's audience figures"
          : `the question "${v.question}" is not one this connector `
          + "answers");
      const at = await ctx.o.clock.now();
      const to = v.to ?? dayBefore(at.ok ? at.instant : v.from ?? "");
      const from = v.from ?? minusDays(to, 27);
      const e = spanOk(from, to);
      return e ? bad(e) : results(ctx, client, from, to,
        Math.min(100, Number(v.params?.maxPosts) || 25));
    },
  };
}
