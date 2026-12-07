// What one post asks for, checked against what TikTok's pages say
// before any request. TikTok's rules for an app that posts for a
// creator (the sharing guidelines, read 2026-12-07) leave no default
// to the app: the privacy, each interaction and the music
// confirmation are the caller's explicit choices, and a refusal names
// the one that is missing.
import type { MarketingPost } from "@payroll/contract";

export type Plan = {
  media: "video" | "photos"; mode: "direct" | "inbox";
  transfer: "pull" | "upload"; files: string[];
  privacy?: string; title?: string; description?: string;
  comment: boolean; duet: boolean; stitch: boolean;
  disclosure: "none" | "own-brand" | "branded" | "both";
  aigc: boolean; coverMs?: number; coverIndex: number;
  autoMusic: boolean;
};

const LEVELS = ["PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS",
  "FOLLOWER_OF_CREATOR", "SELF_ONLY"];
const MAP = { public: "PUBLIC_TO_EVERYONE",
  followers: "FOLLOWER_OF_CREATOR", private: "SELF_ONLY" } as const;
const VIDEO = /\.(mp4|mov|webm)$/i;
const PHOTO = /\.(jpe?g|webp)$/i;
const DISCLOSURE = ["none", "own-brand", "branded", "both"];
/** Longest title or caption, in UTF-16 units, from the pages. */
export const MAX = { videoTitle: 2200, photoTitle: 90,
  photoDescription: 4000, photos: 35 };

type Other = Record<string, string | number | boolean>;

/** The plan for a post, or the name of what is wrong. */
export function planOf(post: MarketingPost): Plan | string {
  const o = (post.platformFields.other ?? {}) as Other;
  const video = post.kind === "short-video";
  const photos = post.kind === "image" || post.kind === "carousel";
  if (!video && !photos) return `${post.kind}: TikTok's pages show no `
    + "way to post it";
  const n = post.media.length;
  if (video && n !== 1) return "a film is one file";
  if (post.kind === "image" && n !== 1) return "a photo post of kind "
    + "image is one file; use carousel for several";
  if (post.kind === "carousel" && (n < 2 || n > MAX.photos)) {
    return `a carousel is 2 to ${MAX.photos} photos`;
  }
  const bad = post.media.find((f) => !(video ? VIDEO : PHOTO).test(f));
  if (bad) return `${bad}: TikTok takes ${video ? "MP4, MOV and WebM "
    + "films" : "JPEG and WebP photos"}`;
  const mode = o.mode ?? "direct";
  if (mode !== "direct" && mode !== "inbox") return "mode";
  const transfer = o.transfer ?? "pull";
  if (transfer !== "pull" && transfer !== "upload") return "transfer";
  if (photos && transfer === "upload") return "photos are pulled from "
    + "an address; TikTok's page allows no upload for them";
  const level = o.privacyLevel ?? (post.platformFields.privacy
    ? MAP[post.platformFields.privacy] : undefined);
  const flag = (k: string) => typeof o[k] === "boolean"
    ? o[k] as boolean : undefined;
  const dis = o.disclosure ?? "none";
  if (typeof dis !== "string" || !DISCLOSURE.includes(dis)) {
    return "disclosure";
  }
  const p: Plan = { media: video ? "video" : "photos", mode, transfer,
    files: post.media, comment: flag("allowComment") ?? false,
    duet: flag("allowDuet") ?? false, stitch: flag("allowStitch")
      ?? false, disclosure: dis as Plan["disclosure"],
    aigc: post.platformFields.generatedContentLabel === true,
    coverIndex: Number(o.coverIndex ?? 0),
    autoMusic: flag("autoMusic") ?? false };
  if (mode === "direct") {
    const e = directRules(p, level, o, video, flag);
    if (e) return e;
    p.privacy = level as string;
  }
  return fill(p, post, o, video);
}

function directRules(p: Plan, level: unknown, o: Other, video: boolean,
  flag: (k: string) => boolean | undefined): string | undefined {
  if (typeof level !== "string" || !LEVELS.includes(level)) {
    return "privacy: TikTok's rules give the app no default; choose one";
  }
  const need = video ? ["allowComment", "allowDuet", "allowStitch"]
    : ["allowComment"];
  const gap = need.find((k) => flag(k) === undefined);
  if (gap) return `${gap}: TikTok's rules give the app no default; `
    + "choose true or false";
  if (o.musicUsageConfirmed !== true) return "musicUsageConfirmed: the "
    + "person who posts must confirm TikTok's Music Usage Confirmation";
  if ((p.disclosure === "branded" || p.disclosure === "both")
    && level === "SELF_ONLY") return "branded content cannot be "
    + "private (TikTok's sharing guidelines)";
  return undefined;
}

function fill(p: Plan, post: MarketingPost, o: Other, video: boolean):
  Plan | string {
  const words = post.words;
  const t = typeof o.title === "string" ? o.title : undefined;
  if (video) {
    if (words && words.length > MAX.videoTitle) return "words: at most "
      + `${MAX.videoTitle} characters for a film's caption`;
    if (words) p.title = words;
    const c = o.coverMs;
    if (c !== undefined && !(typeof c === "number" && c >= 0
      && Number.isInteger(c))) return "coverMs";
    if (typeof c === "number") p.coverMs = c;
    return p;
  }
  if (t && t.length > MAX.photoTitle) return "title: at most "
    + `${MAX.photoTitle} characters`;
  if (words && words.length > MAX.photoDescription) return "words: at "
    + `most ${MAX.photoDescription} characters`;
  if (t) p.title = t;
  if (words) p.description = words;
  if (!Number.isInteger(p.coverIndex) || p.coverIndex < 0
    || p.coverIndex >= p.files.length) return "coverIndex";
  return p;
}
