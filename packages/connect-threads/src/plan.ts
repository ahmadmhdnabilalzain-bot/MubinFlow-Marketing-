// What a post asks for, or why it is refused, before any request. All
// limits are from the pages read (`pages.ts`). Where a page was
// silent the case is refused with a reason, never guessed.
import type { MarketingPost } from "@payroll/contract";
import { LIMITS } from "./pages";

export type FileKind = "image" | "video";
export type Plan = {
  kind: "TEXT" | "IMAGE" | "VIDEO" | "CAROUSEL";
  files: { ref: string; kind: FileKind }[];
  alt: (i: number) => string | undefined;
  extra: Record<string, string>;
};
const REPLY = ["everyone", "accounts_you_follow", "mentioned_only",
  "parent_post_author_only", "followers_only"];

/** The kind of a file from its reference's extension. */
export const kindOfFile = (ref: string): FileKind | undefined =>
  /\.(jpe?g|png)$/i.test(ref) ? "image"
    : /\.(mp4|mov)$/i.test(ref) ? "video" : undefined;

/** The page's count: an emoji is its UTF-8 bytes, any other character
 * is one. */
export function textLength(s: string): number {
  let n = 0;
  for (const c of s) {
    n += /\p{Extended_Pictographic}/u.test(c)
      ? new TextEncoder().encode(c).length : 1;
  }
  return n;
}
const URLS = /https?:\/\/[^\s]+/gi;

function checkText(words: string | undefined, link: string | undefined,
  kind: Plan["kind"]): string | undefined {
  if (kind === "TEXT" && !words) return "a text post holds words";
  if (words && textLength(words) > LIMITS.textMax) {
    return `words over ${LIMITS.textMax} characters (an emoji counts `
      + "as its UTF-8 bytes)";
  }
  const urls = new Set(words?.match(URLS) ?? []);
  if (link) {
    if (kind !== "TEXT") return "linkAttachment is for a text-only post";
    if (!/^https?:\/\/\S+$/i.test(link)) return "linkAttachment";
    urls.add(link);
  }
  return urls.size > LIMITS.linksMax
    ? `more than ${LIMITS.linksMax} different links` : undefined;
}

/** What the post asks for, or why it is refused. */
export function plan(p: MarketingPost): Plan | string {
  const o = (p.platformFields.other ?? {}) as Record<string,
    string | number | boolean>;
  if (p.platformFields.privacy && p.platformFields.privacy !== "public") {
    return "Threads' pages offer no private or followers-only post";
  }
  const kinds = p.media.map(kindOfFile);
  if (kinds.some((k) => !k)) return "a file Threads takes is JPEG, "
    + "PNG, MP4 or MOV";
  const ks = kinds as FileKind[];
  const files = p.media.map((ref, i) => ({ ref, kind: ks[i]! }));
  const kind: Plan["kind"] = p.kind === "carousel" ? "CAROUSEL"
    : p.kind === "image" ? "IMAGE" : p.kind === "short-video" ? "VIDEO"
      : "TEXT";
  const n = files.length;
  if (kind === "CAROUSEL" && (n < LIMITS.carouselMin
    || n > LIMITS.carouselMax)) return "a carousel holds "
    + `${LIMITS.carouselMin} to ${LIMITS.carouselMax} pictures or films`;
  if (kind === "IMAGE" && !(n === 1 && ks[0] === "image")) {
    return "an image post holds one picture";
  }
  if (kind === "VIDEO" && !(n === 1 && ks[0] === "video")) {
    return "a video post holds one film";
  }
  if (kind === "TEXT" && n > 0) return "a text post holds no file";
  const link = typeof o.linkAttachment === "string"
    ? o.linkAttachment : undefined;
  const why = checkText(p.words, link, kind);
  if (why) return why;
  const extra: Record<string, string> = {};
  if (o.replyControl !== undefined) {
    if (!REPLY.includes(String(o.replyControl))) return "replyControl";
    extra.reply_control = String(o.replyControl);
  }
  if (o.topicTag !== undefined) {
    const t = String(o.topicTag);
    if (t.length < 1 || t.length > LIMITS.topicMax || /[.&]/.test(t)) {
      return "topicTag: 1 to 50 characters, no full stop or ampersand";
    }
    extra.topic_tag = t;
  }
  if (link) extra.link_attachment = link;
  const alt = (k: string) => typeof o[k] === "string"
    && (o[k] as string).length <= LIMITS.altMax ? o[k] as string
    : undefined;
  return { kind, files, extra, alt: (i) => alt(`altText${i + 1}`)
    ?? (i === 0 ? alt("altText") : undefined) };
}
