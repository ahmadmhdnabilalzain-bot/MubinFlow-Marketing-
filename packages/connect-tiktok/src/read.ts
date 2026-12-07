// The reading side: `readResults` and `read` (question `results`).
// TikTok's pages (read 2026-12-07) give the account's totals as of now
// (user info) and each public video's own figures (video list); they
// show no figures by day and no audience. The answer says so, passes
// TikTok's data on as data, and shows a figure TikTok did not give as
// `null` with its name in `notRead`, never as 0.
import { MarketingPlatformReadInput } from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse, type MarketingConnector,
  type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import { send, isVideoId, type Ans, type Json } from "./api";
import type { TtCtx } from "./ctx";
import { dayBefore, daysBetween, isDay, minusDays, startOf } from "./days";
import { PAGE, READ_ON } from "./pages";
import { nowMs, openSession, type Session } from "./session";

type Reads = Pick<MarketingConnector, "read" | "readResults">;
export type NotRead = { what: string; why: string };
const MAX_SPAN = 90;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const STATS = ["follower_count", "following_count", "likes_count",
  "video_count"] as const;
const FIGURES = ["view_count", "like_count", "comment_count",
  "share_count"] as const;
const VIDEO_FIELDS = ["id", "create_time", "title", "duration",
  ...FIGURES].join(",");

const NEVER: NotRead[] = [
  { what: "figures by day (reach, profile views, followers by day)",
    why: "not found: no page read gives them" },
  { what: "audience (country, city, age, gender, hours online)",
    why: "not found: no page read gives it" },
  { what: "watch time and retention of a video",
    why: "not found: the video object has no such field" }];

const has = (s: Session, scope: string) => s.scopes === undefined
  || s.scopes.includes(scope);

async function account(ctx: TtCtx, client: string, s: Session):
  Ans<{ account: Json; notRead: NotRead[] }> {
  const stats = has(s, "user.info.stats"), prof = has(s, "user.info.profile");
  const r = await send(ctx, { client }, s.access, { method: "GET",
    path: "/v2/user/info/", query: { fields: ["open_id", "display_name",
      ...(prof ? ["username", "is_verified"] : []),
      ...(stats ? STATS : [])].join(",") } });
  if (!r.ok) return r;
  const u: Json = r.json.data?.user ?? {};
  const notRead: NotRead[] = [];
  if (!stats) notRead.push({ what: "account totals", why: "the scope "
    + "user.info.stats was not granted" });
  const out: Json = { openId: u.open_id ?? s.openId,
    displayName: u.display_name ?? null, username: u.username ?? null,
    verified: u.is_verified ?? null };
  if (stats) for (const k of STATS) {
    const v = u[k];
    out[k] = typeof v === "number" ? v : null;
    if (out[k] === null) notRead.push({ what: k, why: "TikTok did not "
      + "give it" });
  }
  return marketingOk({ account: out, notRead });
}

type Video = Json;
function shape(v: Json, notRead: NotRead[]): Video | undefined {
  if (!isVideoId(v?.id)) return undefined;
  const out: Video = { id: v.id, createdAt: Number(v.create_time) > 0
    ? new Date(Number(v.create_time) * 1000).toISOString() : null,
  title: typeof v.title === "string" ? v.title : null,
  durationSeconds: typeof v.duration === "number" ? v.duration : null };
  for (const k of FIGURES) {
    out[k] = typeof v[k] === "number" ? v[k] : null;
    if (out[k] === null) notRead.push({ what: `${k} of video ${v.id}`,
      why: "TikTok did not give it" });
  }
  return out;
}

/** Walks the video list, newest first, until it passes `from`, the
 * list ends, `max` videos are held or the page cap is reached. */
async function videos(ctx: TtCtx, client: string, s: Session,
  from: number, to: number, max: number):
  Ans<{ videos: Video[]; notRead: NotRead[] }> {
  const notRead: NotRead[] = [], held: Video[] = [];
  if (!has(s, "video.list")) return marketingOk({ videos: [],
    notRead: [{ what: "videos", why: "the scope video.list was not "
      + "granted" }] });
  let cursor: number | undefined;
  for (let page = 0; page < (ctx.o.maxPages ?? 5); page += 1) {
    const r = await send(ctx, { client }, s.access, { method: "POST",
      path: "/v2/video/list/", query: { fields: VIDEO_FIELDS },
      json: { max_count: 20, ...(cursor !== undefined ? { cursor } : {}) } });
    if (!r.ok) return r;
    const d = r.json.data ?? {};
    const list: Json[] = Array.isArray(d.videos) ? d.videos : [];
    let passed = false;
    for (const v of list) {
      const t = Number(v?.create_time);
      if (t < from) { passed = true; continue; }
      const one = t <= to ? shape(v, notRead) : undefined;
      if (one && held.length < max) held.push(one);
    }
    const next = d.cursor;
    if (passed || d.has_more !== true || !Number.isInteger(next)
      || next === cursor || held.length >= max) break;
    cursor = next;
  }
  return marketingOk({ videos: held, notRead });
}

async function results(ctx: TtCtx, client: string, span: { from: string;
  to: string }, max: number): Ans<{ answer: MarketingReadAnswer }> {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const a = await account(ctx, client, o.session);
  if (!a.ok) return a;
  const from = startOf(span.from), to = startOf(span.to) + 86_399;
  const v = await videos(ctx, client, o.session, from, to, max);
  if (!v.ok) return v;
  const at = await nowMs(ctx);
  return marketingOk({ answer: { asData: true, platform: "tiktok", data: {
    platform: "tiktok", readAt: new Date(at ?? 0).toISOString(), span,
    source: { pages: [PAGE.user, PAGE.list], readOn: READ_ON },
    account: a.account, accountFiguresAre: "totals as of readAt, not "
      + "for the span", videos: v.videos,
    notRead: [...a.notRead, ...v.notRead, ...NEVER] } } });
}

function spanOk(from: unknown, to: unknown): string | undefined {
  if (!isDay(from) || !isDay(to) || from > to) return "platform or days";
  return daysBetween(from, to).length > MAX_SPAN
    ? `at most ${MAX_SPAN} days in one read` : undefined;
}

/** The reading operations. */
export function tiktokReads(ctx: TtCtx): Reads {
  return {
    readResults: async (client, i) => {
      const e = spanOk(i?.from, i?.to);
      if (e || i?.platform !== "tiktok") return bad(e ?? "platform");
      return results(ctx, client, { from: i.from, to: i.to }, 40);
    },
    read: async (client, input) => {
      const p = marketingParse(MarketingPlatformReadInput, input,
        "invalid-input");
      if (!p.ok) return bad("a read-only question");
      const v = p.value;
      if (v.platform !== "tiktok") return bad("platform");
      if (v.question !== "results") return marketingRefuse(
        "operation-not-offered", `the question "${v.question}" is not `
        + "one TikTok's pages answer: not found");
      const now = await nowMs(ctx);
      const to = dayBefore(new Date(now ?? 0).toISOString());
      const span = v.from && v.to ? { from: v.from, to: v.to }
        : { from: minusDays(to, 27), to };
      const e = spanOk(span.from, span.to);
      if (e) return bad(e);
      const max = Math.min(100, Number(v.params?.maxVideos) || 40);
      return results(ctx, client, span, max);
    },
  };
}
