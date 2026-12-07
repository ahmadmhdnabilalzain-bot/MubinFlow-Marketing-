// Each post's figures: the media list of the account, then the
// insights of each post (by the metrics the Media Insights page lists
// for its surface). A figure the platform does not give is absent.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { startOf } from "./days";
import {
  graph, isCursor, isId, type Ans, type Json, type Who,
} from "./graph";
import type { NotRead } from "./ig-account";

export type PostFigures = {
  id: string; kind: string; postedAt: string; address?: string;
  figures: Record<string, number>;
};
const FEED = ["reach", "views", "likes", "comments", "shares", "saved",
  "total_interactions"];
const REELS = [...FEED, "ig_reels_avg_watch_time"];
const LIST = "id,media_type,media_product_type,timestamp,permalink,"
  + "like_count,comments_count";

/** The kind of a post, from the platform's two type fields. */
export function kindOf(m: Json): string {
  if (m.media_product_type === "REELS") return "reel";
  if (m.media_product_type === "STORY") return "story";
  return { IMAGE: "image", VIDEO: "video", CAROUSEL_ALBUM: "carousel" }[
    m.media_type as string] ?? "other";
}

function read(json: Json): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of (Array.isArray(json.data) ? json.data : []) as Json[]) {
    const v = m?.values?.[0]?.value ?? m?.total_value?.value;
    if (typeof m?.name === "string" && typeof v === "number") out[m.name] = v;
  }
  return out;
}

const MAX_PAGES = 10;
export const MAX_POSTS = 100;

async function listMedia(ctx: MetaCtx, w: Who, token: string, ig: string,
  from: string, to: string, want: number): Ans<{ media: Json[] }> {
  const max = Math.min(want, MAX_POSTS);
  const media: Json[] = [];
  const seen = new Set<string>();
  let after: string | undefined;
  for (let page = 0; page < MAX_PAGES && media.length < max; page++) {
    const r = await graph(ctx, w, token, `${ig}/media`, { fields: LIST,
      limit: Math.min(50, max - media.length), since: startOf(from),
      until: startOf(to) + 86_399, ...(after ? { after } : {}) });
    if (!r.ok) return r;
    const rows: Json[] = Array.isArray(r.json.data) ? r.json.data : [];
    media.push(...rows);
    const next = r.json.paging?.next ? r.json.paging?.cursors?.after
      : undefined;
    if (rows.length === 0 || next === undefined || seen.has(next)) break;
    if (!isCursor(next)) return marketingRefuse("platform-error",
      "Meta gave a paging cursor that cannot be used");
    seen.add(next);
    after = next;
  }
  return marketingOk({ media: media.slice(0, max) });
}

/** The posts of a span with their figures. */
export async function posts(ctx: MetaCtx, w: Who, token: string,
  ig: string, from: string, to: string, max: number):
  Ans<{ posts: PostFigures[]; notRead: NotRead[] }> {
  const l = await listMedia(ctx, w, token, ig, from, to, max);
  if (!l.ok) return l;
  const out: PostFigures[] = [], notRead: NotRead[] = [];
  for (const m of l.media) {
    if (!isId(m.id)) {
      notRead.push({ what: "a post", why: "Meta gave an id that cannot "
        + "be used" });
      continue;
    }
    const kind = kindOf(m);
    const r = await graph(ctx, w, token, `${m.id}/insights`, { metric:
      (kind === "reel" ? REELS : FEED).join(",") });
    if (!r.ok && r.code !== "platform-error") return r;
    if (!r.ok) notRead.push({ what: "figures of one post",
      why: r.message });
    const figures = r.ok ? read(r.json) : {};
    for (const [k, f] of [["likes", m.like_count], ["comments",
      m.comments_count]] as const) {
      if (figures[k] === undefined && typeof f === "number") {
        figures[k] = f;
      }
    }
    out.push({ id: String(m.id), kind, postedAt: String(m.timestamp),
      ...(m.permalink ? { address: String(m.permalink) } : {}), figures });
  }
  return marketingOk({ posts: out, notRead });
}
