// Each actor's items, mapped to the two records. A figure the item
// does not give (absent, null, negative) is left out and, for an
// account, named in `notRead`; it is never 0.
import type {
  MarketingNotRead as NotRead, MarketingPlatform, MarketingPublicAccount,
  MarketingPublicPost, MarketingPublicPostKind as PostKind,
} from "@payroll/contract";
import { compact, isoOf, link, num, words } from "./clean";
import { ACTORS, type Served } from "./actors";

type Item = Record<string, any>;
export type Ctx = { platform: Served; handle: string; readAt: string };

const ADDRESS: Record<Served, (h: string) => string> = {
  tiktok: (h) => `https://www.tiktok.com/@${h}`,
  instagram: (h) => `https://www.instagram.com/${h}/`,
  facebook: (h) => `https://www.facebook.com/${h}`,
};
export const addressOf = (p: Served, h: string) => ADDRESS[p](h);

/** The provider and the actor, named beside the source. */
const source = (p: Served, role: "account" | "posts") =>
  ({ kind: "provider" as const, providerData:
    `Apify: ${ACTORS[p][role].id.replace("~", "/")}`.slice(0, 100) });

/** An item the actor sent in place of data: its own words. */
export function itemError(p: Served, items: Item[]):
{ code: "not-found" | "provider-error"; message: string } | undefined {
  const e = items.find((i) => i && typeof i.errorCode === "string");
  if (!e || items.some((i) => i && !i.errorCode)) return undefined;
  const text = words(e.error, 300) ?? words(e.errorCode, 80) ?? "error";
  const code = /NOT_FOUND/.test(String(e.errorCode))
    ? "not-found" : "provider-error";
  return { code, message: `${p} actor: ${text}` };
}

type Fig = [string, unknown, (v: unknown) => unknown];
function figures(ctx: Ctx, fs: Fig[], lacks: string[]) {
  const notRead: NotRead[] = [];
  const out: Record<string, unknown> = {};
  for (const [name, raw, f] of fs) {
    const v = f(raw);
    if (v === undefined) {
      notRead.push({ what: name, why: "the source did not give it" });
    } else out[name] = v;
  }
  for (const l of lacks) notRead.push({ what: l,
    why: `the ${ctx.platform} actor does not return it` });
  return { out, notRead };
}

const bool = (v: unknown) => typeof v === "boolean" ? v : undefined;
const name = (v: unknown) => words(v, 200);
// Per platform: the item's key for each figure, where it gives one.
const KEYS: Record<Served, Record<string, string | undefined>> = {
  tiktok: { nameData: "nickName", followers: "fans",
    following: "following", postCount: "video", verified: "verified" },
  instagram: { nameData: "fullName", followers: "followersCount",
    following: "followsCount", postCount: "postsCount",
    verified: "verified" },
  facebook: { nameData: "title", followers: "followers" },
};
const KIND: [string, (v: unknown) => unknown][] = [["nameData", name],
  ["followers", num], ["following", num], ["postCount", num],
  ["verified", bool]];

export function mapAccount(ctx: Ctx, items: Item[]):
MarketingPublicAccount | undefined {
  const it = items.find((i) => i && typeof i === "object");
  if (!it) return undefined;
  const a: Item = ctx.platform === "tiktok" ? (it.authorMeta ?? {}) : it;
  const fs: Fig[] = KIND.filter(([n]) => !ACTORS[ctx.platform].account
    .lacks.includes(n)).map(([n, f]) => {
    const k = KEYS[ctx.platform][n];
    return [n, k ? a[k] : undefined, f];
  });
  const { out, notRead } = figures(ctx, fs,
    ACTORS[ctx.platform].account.lacks);
  return { platform: ctx.platform as MarketingPlatform,
    handle: ctx.handle, address: addressOf(ctx.platform, ctx.handle),
    ...out, readAt: ctx.readAt, source: source(ctx.platform, "account"),
    notRead } as MarketingPublicAccount;
}

const kindIg = (i: Item): PostKind => i.type === "Sidecar" ? "carousel"
  : i.type === "Video" ? (i.productType === "clips" ? "reel" : "video")
    : i.type === "Image" ? "image" : "other";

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
  if (ctx.platform === "tiktok") return post(ctx, { id: i.id,
    at: i.createTimeISO ?? i.createTime, address: i.webVideoUrl,
    kind: i.isSlideshow === true ? "carousel" : "video", rest: {
      likes: num(i.diggCount), comments: num(i.commentCount),
      views: num(i.playCount), shares: num(i.shareCount),
      saves: num(i.collectCount), seconds: num(i.videoMeta?.duration),
      captionData: words(i.text, 2200),
      mediaAddress: link(Array.isArray(i.mediaUrls) ? i.mediaUrls[0]
        : undefined) } });
  if (ctx.platform === "instagram") return post(ctx, { id: i.id ?? i.shortCode,
    at: i.timestamp, address: i.url, kind: kindIg(i), rest: {
      likes: num(i.likesCount), comments: num(i.commentsCount),
      views: num(i.videoPlayCount ?? i.videoViewCount),
      seconds: num(i.videoDuration), captionData: words(i.caption, 2200),
      mediaAddress: link(i.videoUrl ?? i.displayUrl) } });
  return post(ctx, { id: i.postId, at: i.time ?? i.timestamp,
    address: i.url, kind: "other", rest: {
      likes: num(i.likes), comments: num(i.comments),
      shares: num(i.shares), views: num(i.viewsCount),
      captionData: words(i.text, 2200) } });
}
