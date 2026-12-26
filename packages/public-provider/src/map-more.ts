// LinkedIn company, YouTube channel, X and Snapchat answers, mapped
// from the vendor's documented fields (never live-read yet). A figure
// not given is left out, never 0.
import type { MarketingPublicPostKind as PostKind } from "@payroll/contract";
import { num, words } from "./clean";

type Item = Record<string, any>;
export type More = "linkedin" | "youtube" | "x" | "snapchat";
type Fig = [string, unknown];

export const MORE_ADDRESS: Record<More, (h: string) => string> = {
  linkedin: (h) => `https://www.linkedin.com/company/${h}`,
  youtube: (h) => `https://www.youtube.com/@${h}`,
  x: (h) => `https://x.com/${h}`,
  snapchat: (h) => `https://www.snapchat.com/add/${h}`,
};

/** "9,221 videos" or "1455400" as a whole number. */
const counted = (v: unknown): number | undefined =>
  typeof v === "string" && /^[\d,]+( \w+)?$/.test(v)
    ? num(Number(v.replace(/[^\d]/g, ""))) : num(v);

export function moreFigures(p: More, b: Item): Fig[] {
  if (p === "linkedin") return [["nameData", words(b.name, 200)]];
  if (p === "youtube") return [["nameData", words(b.name, 200)],
    ["followers", num(b.subscriberCount)],
    ["postCount", counted(b.videoCountText)]];
  if (p === "snapchat") return [
    ["nameData", words(b.userProfile?.title, 200)],
    ["followers", counted(b.userProfile?.subscriberCount)]];
  const l = b.legacy ?? {};
  return [["nameData", words(l.name, 200)],
    ["followers", num(l.followers_count)],
    ["following", num(l.friends_count)],
    ["postCount", num(l.statuses_count)],
    ["verified", typeof b.is_blue_verified === "boolean"
      ? b.is_blue_verified : undefined]];
}

export const moreList = (p: More, b: Item): unknown =>
  p === "linkedin" ? b.posts : p === "youtube" ? b.videos : b.tweets;

export const moreTime = (p: More, i: Item): unknown =>
  p === "linkedin" ? i?.datePublished : p === "youtube"
    ? i?.publishedTime : i?.legacy?.created_at;

/** The fields of one post, for `post()` in map.ts. */
export function morePost(p: More, i: Item): { id: unknown; at: unknown;
  address: unknown; kind: PostKind; rest: Record<string, unknown> } {
  const at = moreTime(p, i);
  if (p === "linkedin") return { id: i.id, at, address: i.url,
    kind: "other", rest: { captionData: words(i.text, 2200) } };
  if (p === "youtube") return { id: i.id, at, address: i.url,
    kind: "video", rest: { views: num(i.viewCountInt),
      seconds: num(i.lengthSeconds), captionData: words(i.title, 2200) } };
  const l = i.legacy ?? {};
  return { id: i.rest_id, at, address: i.url, kind: "other", rest: {
    likes: num(l.favorite_count), comments: num(l.reply_count),
    shares: num(l.retweet_count), views: counted(i.views?.count),
    captionData: words(l.full_text, 2200) } };
}
