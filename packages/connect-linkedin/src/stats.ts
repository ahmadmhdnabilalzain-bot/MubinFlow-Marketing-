// The Page's own figures, from the share, follower and page
// statistics pages (read 2026-12-07). Each figure LinkedIn did not
// give is absent and named in `notRead`; none is made 0.
import { marketingOk } from "@payroll/marketing/marketing";
import { rl, send, type Ans, type Json } from "./api";
import type { LiCtx } from "./ctx";
import { startOf } from "./days";
import type { Session } from "./session";

export type NotRead = { what: string; why: string };
type Day = Record<string, unknown>;
const DAY_MS = 86_400_000;
const interval = (from: string, to: string) => rl(`(timeRange:(start:${
  startOf(from) * 1000},end:${startOf(to) * 1000 + DAY_MS}),`
  + "timeGranularityType:DAY)");
const dayOf = (e: Json) => new Date(Number(e.timeRange?.start))
  .toISOString().slice(0, 10);
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v)
  ? v : undefined;

/** Keeps the figures present; names each one absent. */
function pick(row: Json | undefined, names: [string, string][],
  where: string, notRead: NotRead[], day: string): Day {
  const out: Day = {};
  for (const [from, to] of names) {
    const v = num(row?.[from]);
    if (v === undefined) {
      notRead.push({ what: `${where}.${to} on ${day}`, why: `LinkedIn `
        + `gave no ${from}` });
    } else out[to] = v;
  }
  return out;
}

const SHARE: [string, string][] = [["impressionCount", "impressions"],
  ["uniqueImpressionsCount", "uniqueImpressions"],
  ["clickCount", "clicks"], ["likeCount", "likes"],
  ["commentCount", "comments"], ["shareCount", "shares"],
  ["engagement", "engagement"]];

/** One call of a statistics page; elements come back as rows. */
const rows = async (ctx: LiCtx, client: string, s: Session, path: string,
  query: string): Ans<{ rows: Json[] }> => {
  const r = await send(ctx, client, s.token, { method: "GET", path,
    query });
  return r.ok ? marketingOk({ rows: Array.isArray(r.json.elements)
    ? r.json.elements : [] }) : r;
};

export async function shareDays(ctx: LiCtx, client: string, s: Session,
  from: string, to: string, days: Map<string, Day>, notRead: NotRead[]):
  Ans<object> {
  const r = await rows(ctx, client, s, "organizationalEntityShareStatistics",
    `q=organizationalEntity&organizationalEntity=${rl(s.org)}`
    + `&timeIntervals=${interval(from, to)}`);
  if (!r.ok) return r;
  for (const e of r.rows) {
    const d = dayOf(e);
    days.set(d, { ...days.get(d), shares: pick(e.totalShareStatistics,
      SHARE, "shares", notRead, d) });
  }
  return marketingOk();
}

export async function followerDays(ctx: LiCtx, client: string,
  s: Session, from: string, to: string, days: Map<string, Day>,
  notRead: NotRead[]): Ans<object> {
  const r = await rows(ctx, client, s,
    "organizationalEntityFollowerStatistics", "q=organizationalEntity&"
    + `organizationalEntity=${rl(s.org)}&timeIntervals=${
      interval(from, to)}`);
  if (!r.ok) return r;
  for (const e of r.rows) {
    const d = dayOf(e);
    days.set(d, { ...days.get(d), followers: pick(e.followerGains, [[
      "organicFollowerGain", "organicGain"], ["paidFollowerGain",
      "paidGain"]], "followers", notRead, d) });
  }
  return marketingOk();
}

export async function pageDays(ctx: LiCtx, client: string, s: Session,
  from: string, to: string, days: Map<string, Day>, notRead: NotRead[]):
  Ans<object> {
  const r = await rows(ctx, client, s, "organizationPageStatistics",
    `q=organization&organization=${rl(s.org)}&timeIntervals=${
      interval(from, to)}`);
  if (!r.ok) return r;
  for (const e of r.rows) {
    const d = dayOf(e), v = e.totalPageStatistics?.views;
    days.set(d, { ...days.get(d), pageViews: {
      ...pick(v?.allPageViews, [["pageViews", "views"],
        ["uniquePageViews", "uniqueViews"]], "pageViews", notRead, d),
      ...pick(v?.overviewPageViews, [["pageViews", "overviewViews"]],
        "pageViews", notRead, d) } });
  }
  return marketingOk();
}

/** Lifetime follower facets (the top 100 of each). */
export async function audience(ctx: LiCtx, client: string, s: Session):
  Ans<{ audience: Record<string, unknown>; notRead: NotRead[] }> {
  const r = await rows(ctx, client, s,
    "organizationalEntityFollowerStatistics", "q=organizationalEntity&"
    + `organizationalEntity=${rl(s.org)}`);
  if (!r.ok) return r;
  const out: Record<string, unknown> = {};
  for (const [k, list] of Object.entries(r.rows[0] ?? {})) {
    if (!k.startsWith("followerCountsBy") || !Array.isArray(list)) continue;
    out[k] = list.map((x: Json) => ({ ...Object.fromEntries(Object.entries(
      x).filter(([n, v]) => n !== "followerCounts"
      && typeof v === "string")), organic: num(x.followerCounts
      ?.organicFollowerCount), paid: num(x.followerCounts
      ?.paidFollowerCount) }));
  }
  const notRead = r.rows.length ? [] : [{ what: "follower facets",
    why: "LinkedIn gave no element" }];
  return marketingOk({ audience: out, notRead });
}

/** Each post's own figures: the Page's latest posts, then one call
 * for their statistics. */
export async function postFigures(ctx: LiCtx, client: string, s: Session,
  max: number): Ans<{ posts: unknown[]; notRead: NotRead[] }> {
  const top = await rows(ctx, client, s, "posts", `q=author&author=${rl(
    s.org)}&count=${Math.min(100, max)}&sortBy=CREATED`);
  if (!top.ok) return top;
  const ids = top.rows.map((p) => String(p.id));
  const by = (t: string) => ids.filter((i) => i.startsWith(`urn:li:${t}:`)
    && /^urn:li:\w+:\d{1,30}$/.test(i)).map(rl).join(",");
  const sh = by("share"), ug = by("ugcPost");
  const notRead: NotRead[] = [];
  if (!ids.length) return marketingOk({ posts: [], notRead });
  const st = await rows(ctx, client, s, "organizationalEntityShareStatistics",
    `q=organizationalEntity&organizationalEntity=${rl(s.org)}`
    + `${sh ? `&shares=List(${sh})` : ""}${ug ? `&ugcPosts=List(${ug})`
      : ""}`);
  if (!st.ok) return st;
  const posts = top.rows.map((p) => {
    const e = st.rows.find((x) => x.share === p.id || x.ugcPost === p.id);
    return { id: p.id, publishedAt: num(p.publishedAt) === undefined
      ? undefined : new Date(p.publishedAt).toISOString(),
    ...pick(e?.totalShareStatistics, SHARE, `post ${p.id}`, notRead,
      "lifetime") };
  });
  return marketingOk({ posts, notRead });
}
