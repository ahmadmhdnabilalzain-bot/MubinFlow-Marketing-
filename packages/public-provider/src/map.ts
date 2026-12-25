// Each answer's fields, mapped to the two records. A figure the
// answer does not give (absent, null, negative) is left out and, for
// an account, named in `notRead`; it is never 0.
import type {
  MarketingNotRead as NotRead, MarketingPlatform, MarketingPublicAccount,
  MarketingPublicPost, MarketingPublicPostKind as PostKind,
} from "@payroll/contract";
import { compact, isoOf, link, num, words } from "./clean";
import { ENDPOINTS, type Served } from "./endpoints";
import { MORE_ADDRESS, moreFigures, moreList, morePost, moreTime,
  type More } from "./map-more";

type Item = Record<string, any>;
export type Ctx = { platform: Served; handle: string; readAt: string };

const ADDRESS: Record<Served, (h: string) => string> = {
  tiktok: (h) => `https://www.tiktok.com/@${h}`,
  instagram: (h) => `https://www.instagram.com/${h}/`,
  facebook: (h) => `https://www.facebook.com/${h}`,
  ...MORE_ADDRESS,
};
const isMore = (p: Served): p is More => p in MORE_ADDRESS;
export const addressOf = (p: Served, h: string) => ADDRESS[p](h);

/** The vendor and the endpoint, named beside the source. */
const source = (p: Served, role: "account" | "posts") =>
  ({ kind: "provider" as const, providerData: `ScrapeCreators: ${
    role === "posts" ? ENDPOINTS[p].posts!.path
      : ENDPOINTS[p].account[0]!.path}`.slice(0, 100) });

const at = (o: unknown, ...path: string[]): unknown =>
  path.reduce<any>((v, k) => v?.[k], o);
const first = (...vs: unknown[]) => vs.find((v) => v !== undefined
  && v !== null);
const bool = (v: unknown) => typeof v === "boolean" ? v : undefined;

type Fig = [string, unknown];
/** The figures of one account answer, by platform. */
function raw(p: Served, b: Item, count: unknown): Fig[] {
  if (isMore(p)) return moreFigures(p, b);
  if (p === "tiktok") return [
    ["nameData", words(at(b, "user", "nickname"), 200)],
    ["followers", num(at(b, "stats", "followerCount"))],
    ["following", num(at(b, "stats", "followingCount"))],
    ["postCount", num(at(b, "stats", "videoCount"))],
    ["verified", bool(at(b, "user", "verified"))]];
  if (p === "facebook") return [
    ["nameData", words(first(b.name, b.title), 200)],
    ["followers", num(b.followerCount)]];
  const u = at(b, "data", "user");
  return [["nameData", words(at(u, "full_name"), 200)],
    ["followers", num(first(at(u, "edge_followed_by", "count"),
      at(u, "follower_count")))],
    ["following", num(first(at(u, "edge_follow", "count"),
      at(u, "following_count")))],
    ["postCount", num(count ?? at(u, "edge_owner_to_timeline_media",
      "count"))],
    ["verified", bool(first(at(u, "is_verified"), at(u, "verified"),
      at(b, "data", "is_verified")))]];
}

/** Instagram's post count, from its own endpoint when that gave one
 * and said it was exact. */
export function exactCount(b: Item | undefined): number | undefined {
  if (!b || b.is_estimated === true) return undefined;
  return num(first(b.post_count, b.count));
}

/** Whether the answer is a private account's: nothing of it is read. */
export const isPrivate = (b: Item): boolean => [
  at(b, "data", "user", "is_private"), at(b, "user", "privateAccount"),
  at(b, "legacy", "protected")].includes(true);

export function mapAccount(ctx: Ctx, b: Item, count?: unknown):
MarketingPublicAccount | undefined {
  if (!b || typeof b !== "object") return undefined;
  const fs = raw(ctx.platform, b, count);
  const lacks = ENDPOINTS[ctx.platform].lacks;
  if (fs.every(([, v]) => v === undefined)) return undefined;
  const notRead: NotRead[] = [];
  const out: Record<string, unknown> = {};
  for (const [name, v] of fs) {
    if (v === undefined) notRead.push({ what: name,
      why: "the source did not give it" });
    else out[name] = v;
  }
  for (const l of lacks) notRead.push({ what: l,
    why: `the ${ctx.platform} endpoint does not return it` });
  return { platform: ctx.platform as MarketingPlatform,
    handle: ctx.handle, address: addressOf(ctx.platform, ctx.handle),
    ...out, readAt: ctx.readAt, source: source(ctx.platform, "account"),
    notRead } as MarketingPublicAccount;
}

/** The feed's list, whatever the platform names it. */
export function listOf(p: Served, b: Item): Item[] {
  const l = isMore(p) ? moreList(p, b)
    : p === "tiktok" ? b.aweme_list
    : p === "instagram" ? b.items : first(b.posts, b.items);
  return Array.isArray(l) ? l : [];
}

/** The cursor to the next page, or none when the source says so. */
export function nextOf(p: Served, b: Item): string | undefined {
  if (p === "youtube") return b.continuationToken || undefined;
  const c = p === "tiktok" ? (b.has_more ? b.max_cursor : undefined)
    : p === "instagram" ? (b.more_available === false ? undefined
      : b.next_max_id) : b.cursor;
  return (typeof c === "string" && c !== "") || typeof c === "number"
    ? String(c) : undefined;
}

/** When a post was made, as the feed gives it. */
export const postTime = (p: Served, i: Item): string | undefined =>
  isoOf(isMore(p) ? moreTime(p, i) : p === "tiktok" ? i?.create_time
    : p === "instagram" ? first(i?.created_at, i?.taken_at)
      : i?.publishTime);

function kindIg(i: Item): PostKind {
  if (i.product_type === "clips") return "reel";
  return i.media_type === 8 ? "carousel" : i.media_type === 2 ? "video"
    : i.media_type === 1 ? "image" : "other";
}

function post(ctx: Ctx, f: {
  id: unknown; at: unknown; address: unknown; kind: PostKind;
  rest: Record<string, unknown>;
}): MarketingPublicPost | undefined {
  const id = words(typeof f.id === "number" ? String(f.id) : f.id, 80);
  const postedAt = isoOf(f.at);
  const address = link(f.address);
  if (!id || !postedAt || !address) return undefined;
  return compact({ platform: ctx.platform as MarketingPlatform,
    handle: ctx.handle, id, address, postedAt, kind: f.kind,
    ...f.rest, readAt: ctx.readAt,
    source: source(ctx.platform, "posts") }) as MarketingPublicPost;
}

export function mapPost(ctx: Ctx, i: Item): MarketingPublicPost | undefined {
  if (!i || typeof i !== "object") return undefined;
  if (isMore(ctx.platform)) return post(ctx, morePost(ctx.platform, i));
  if (ctx.platform === "tiktok") {
    const s = i.statistics ?? {};
    return post(ctx, { id: i.aweme_id, at: i.create_time,
      address: i.share_url ?? `${addressOf("tiktok", ctx.handle)}/video/${
        i.aweme_id}`, kind: i.image_post_info ? "carousel" : "video",
      rest: { likes: num(s.digg_count), comments: num(s.comment_count),
        views: num(s.play_count), shares: num(s.share_count),
        saves: num(s.collect_count), captionData: words(i.desc, 2200) } });
  }
  if (ctx.platform === "instagram") return post(ctx, { id: i.code ?? i.id,
    at: first(i.created_at, i.taken_at), kind: kindIg(i),
    address: `https://www.instagram.com/${i.product_type === "clips"
      ? "reel" : "p"}/${i.code}/`, rest: {
      likes: num(i.like_count), comments: num(i.comment_count),
      views: num(i.play_count), seconds: num(i.video_duration),
      captionData: words(first(i.caption?.text, i.caption), 2200),
      mediaAddress: link(first(at(i, "video_versions", "0", "url"),
        at(i, "image_versions2", "candidates", "0", "url"))) } });
  return post(ctx, { id: first(i.id, i.post_id), at: i.publishTime,
    address: i.url, kind: "other", rest: {
      likes: num(i.reactionCount), comments: num(i.commentCount),
      captionData: words(i.text, 2200) } });
}
