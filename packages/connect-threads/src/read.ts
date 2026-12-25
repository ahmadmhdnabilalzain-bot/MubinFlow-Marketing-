// Threads' figures (insights page, read 2026-12-23; permission
// `threads_manage_insights`): the account's views by day, and for one
// day alone its likes, replies and reposts as that day's totals; and
// each post's own figures. A figure the answer lacks is left out, never
// filled in. Followers have no history there and are not read by day.
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans } from "./call";
import type { ThreadsCtx } from "./ctx";
import { openSession, type Session } from "./session";

type Json = Record<string, any>;
type Reads = Pick<MarketingConnector, "read" | "readResults">;
const DAY = 86_400_000;
const MAX_POSTS = 25;
const POST_METRICS = "views,likes,replies,reposts";

const DATE = /^\d{4}-\d\d-\d\d$/;
const unix = (day: string) => Math.floor(Date.parse(
  `${day}T00:00:00+04:00`) / 1000);
const count = (v: unknown) => typeof v === "number"
  && Number.isFinite(v) && v >= 0 ? v : undefined;

/** The account's figures, one row a day. */
async function days(ctx: ThreadsCtx, client: string, s: Session,
  from: string, to: string): Ans<{ days: Json[] }> {
  const metric = from === to ? POST_METRICS : "views";
  const r = await send(ctx, { client }, s.user, { method: "GET",
    path: `${s.id}/threads_insights`, query: { metric,
      since: unix(from), until: unix(to) + DAY / 1000 } });
  if (!r.ok) return r;
  const by = new Map<string, Json>();
  const put = (day: string, name: string, v: unknown) => {
    const n = count(v);
    if (n === undefined || day < from || day > to) return;
    by.set(day, { ...by.get(day), [name]: n });
  };
  for (const m of (r.json.data ?? []) as Json[]) {
    if (from === to) {
      put(from, m.name, m.total_value?.value
        ?? (m.values ?? []).at(-1)?.value);
    } else for (const v of m.values ?? []) {
      put(String(v.end_time ?? "").slice(0, 10), m.name, v.value);
    }
  }
  return marketingOk({ days: [...by].sort().map(([day, figures]) =>
    ({ day, figures })) });
}

/** The posts of the span, each with its own figures. */
async function posts(ctx: ThreadsCtx, client: string, s: Session,
  from: string, to: string): Ans<{ posts: Json[] }> {
  const r = await send(ctx, { client }, s.user, { method: "GET",
    path: `${s.id}/threads`, query: { fields: "id,timestamp",
      since: unix(from), until: unix(to) + DAY / 1000,
      limit: MAX_POSTS } });
  if (!r.ok) return r;
  const out: Json[] = [];
  for (const p of ((r.json.data ?? []) as Json[]).slice(0, MAX_POSTS)) {
    if (!isId(p.id)) continue;
    const i = await send(ctx, { client }, s.user, { method: "GET",
      path: `${p.id}/insights`, query: { metric: POST_METRICS } });
    if (!i.ok) return i;
    const figures = Object.fromEntries(((i.json.data ?? []) as Json[])
      .flatMap((m) => {
        const v = count(m.values?.[0]?.value);
        return v === undefined ? [] : [[String(m.name), v]];
      }));
    out.push({ id: p.id, at: p.timestamp, figures });
  }
  return marketingOk({ posts: out });
}

async function figures(ctx: ThreadsCtx, client: string, from: unknown,
  to: unknown) {
  if (typeof from !== "string" || typeof to !== "string"
    || !DATE.test(from) || !DATE.test(to) || from > to) {
    return marketingRefuse("invalid-input", "platform or days");
  }
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const d = await days(ctx, client, o.session, from, to);
  if (!d.ok) return d;
  const p = await posts(ctx, client, o.session, from, to);
  if (!p.ok) return p;
  const t = await ctx.o.clock.now();
  return marketingOk({ answer: { asData: true, platform: "threads",
    data: { readAt: t.ok ? t.instant : undefined, days: d.days,
      posts: p.posts, notRead: [] } } });
}

/** The reading operations. */
export function threadsReads(ctx: ThreadsCtx): Reads {
  const read = async (client: string, i: any) => {
    if (i?.platform !== "threads") {
      return marketingRefuse("invalid-input", "platform");
    }
    if (i.question && i.question !== "results") {
      return marketingRefuse("operation-not-offered",
        `the question "${i.question}" is not one this connector answers`);
    }
    return figures(ctx, client, i.from, i.to);
  };
  return { read, readResults: read } as unknown as Reads;
}
