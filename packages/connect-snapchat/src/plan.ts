// What a post asks for, read from the product's own record: the one
// file, the words and the platform fields (`platformFields.other`,
// scalars only). Each field is checked here against what the
// Profile Asset Management page says (read 2026-12-07); one that
// fails refuses the whole post before any call is made.
import type { MarketingPost } from "@payroll/contract";
import { KINDS } from "./pages";

export type Dest = "spotlight" | "story" | "saved-story";
export type Plan = {
  dest: Dest; file: string; fileKind: "image" | "video";
  description?: string; caption?: string; link?: string;
  stickerText?: string; placement?: { center_x: number; center_y: number };
  captionY?: number; ttl?: string; locale: string; goLive?: string;
  title?: string;
};
export const SCHEDULE_DAYS = 30;
/** A due time this near counts as "now". */
const NOW_MS = 5 * 60_000;
const TTLS = ["ONE_DAY", "TWO_DAYS", "THREE_DAYS", "ONE_WEEK"];
const TEXT = new RegExp("^[\\p{Script=Latin}\\p{Script=Greek}"
  + "\\p{Script=Cyrillic}\\p{N}\\p{P}\\p{Zs}]+$", "u");
const LOCALE = /^[a-z]{2}_[A-Z]{2}$/;
type Other = Record<string, string | number | boolean>;

/** Text that sits on the picture: one line, the letters the page names. */
function overlay(v: string, max: number, what: string): string | undefined {
  return v.length >= 1 && v.length <= max && TEXT.test(v)
    ? undefined : `${what}: 1 to ${max} characters on one line, Latin, `
    + "Greek or Cyrillic letters, digits and punctuation (no emoji, no "
    + "Arabic: the page names none)";
}

function fileOf(ref: string): "image" | "video" | undefined {
  return /\.mp4$/i.test(ref) ? "video"
    : /\.(jpe?g|png)$/i.test(ref) ? "image" : undefined;
}

function whenOf(dest: Dest, due: string, now: number): string | { r: string }
  | undefined {
  const at = Date.parse(due);
  if (!(at > now + NOW_MS)) return undefined;
  if (dest !== "spotlight") return { r: "Snapchat's pages show no "
    + "schedule for a Story or a Saved Story; only a Spotlight takes "
    + "go_live_timestamp" };
  return at - now > SCHEDULE_DAYS * 86_400_000 ? { r: "a Spotlight may "
    + `be scheduled at most ${SCHEDULE_DAYS} days ahead` }
    : new Date(at).toISOString();
}

function textFields(p: Plan, o: Other, words?: string): string | undefined {
  const s = (k: string) => typeof o[k] === "string" ? o[k] as string
    : undefined;
  const cap = s("caption") ?? (p.dest === "story" ? words : undefined);
  if (cap !== undefined) {
    const e = overlay(cap, 250, "caption");
    if (e) return e;
    p.caption = cap;
  }
  if (s("stickerText") !== undefined) {
    const e = overlay(s("stickerText")!, 40, "stickerText");
    if (e) return e;
    p.stickerText = s("stickerText")!;
  }
  if (p.link) return undefined;
  return p.stickerText || o.stickerX !== undefined
    || o.stickerY !== undefined ? "a sticker needs a link" : undefined;
}

function linkOf(p: Plan, o: Other): string | undefined {
  if (o.link === undefined) return undefined;
  try {
    const u = new URL(String(o.link));
    if (!/^https?:$/.test(u.protocol) || String(o.link).length > 500) {
      throw new Error("");
    }
  } catch { return "link: a full http:// or https:// address"; }
  p.link = String(o.link);
  return undefined;
}

function placeOf(p: Plan, o: Other): string | undefined {
  if (o.stickerX === undefined && o.stickerY === undefined) {
    return undefined;
  }
  const x = Number(o.stickerX), y = Number(o.stickerY);
  if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) {
    return "stickerX and stickerY: both between 0 and 1";
  }
  p.placement = { center_x: x, center_y: y };
  return undefined;
}

function options(p: Plan, o: Other, words?: string): string | undefined {
  if (o.ttl !== undefined) {
    if (p.dest !== "story" || !TTLS.includes(String(o.ttl))) {
      return `ttl: a Story only, one of ${TTLS.join(", ")}`;
    }
    p.ttl = String(o.ttl);
  }
  if (o.captionY !== undefined) {
    const y = Number(o.captionY);
    if (!(y >= 0 && y <= 1)) return "captionY: between 0 and 1";
    p.captionY = y;
  }
  return linkOf(p, o) ?? placeOf(p, o) ?? textFields(p, o, words);
}

type Refuse = { refuse: string; code?: "operation-not-offered" };

/** The kind, file and destination of a post. */
function head(post: MarketingPost, o: Other):
  Pick<Plan, "dest" | "file" | "fileKind" | "locale"> | Refuse {
  const base = (KINDS as Record<string, Dest>)[post.kind];
  if (!base) return { refuse: `a ${post.kind} is not one Snapchat's `
    + "pages show a way to post", code: "operation-not-offered" };
  if (post.media.length !== 1) return { refuse: "exactly one file" };
  const file = String(post.media[0]);
  const fileKind = fileOf(file);
  if (!fileKind || (base === "spotlight" && fileKind !== "video")
    || (post.kind === "image" && fileKind !== "image")) {
    return { refuse: "the file must be .mp4 (a film) or .jpg/.png "
      + "(a picture, for a Story only)" };
  }
  const dest: Dest = o.destination === "saved-story" && base === "story"
    ? "saved-story" : base;
  if (o.destination !== undefined && o.destination !== dest) {
    return { refuse: "destination: saved-story, for a Story only" };
  }
  const locale = o.locale === undefined ? "en_US" : String(o.locale);
  return LOCALE.test(locale) ? { dest, file, fileKind, locale }
    : { refuse: "locale: like en_US" };
}

/** The words of a post as a description or a title. */
function wordsOf(p: Plan, o: Other, words?: string): string | undefined {
  if (p.dest === "spotlight" && words !== undefined) {
    if (words.length > 160) return "words: a Spotlight description is "
      + "at most 160 characters";
    p.description = words;
  }
  if (p.dest !== "saved-story") return undefined;
  const t = String(o.title ?? words ?? "");
  if (t.length < 1 || t.length > 45) return "title: a Saved Story has a "
    + "title of 1 to 45 characters";
  p.title = t;
  return undefined;
}

/** The plan of a post, or the reason it is refused. */
export function planOf(post: MarketingPost, now: number): Plan | Refuse {
  const o = (post.platformFields.other ?? {}) as Other;
  const h = head(post, o);
  if ("refuse" in h) return h;
  const p: Plan = { ...h };
  const bad = wordsOf(p, o, post.words) ?? options(p, o, post.words);
  if (bad) return { refuse: bad };
  if (p.dest === "saved-story" && (p.link || p.caption || p.ttl)) {
    return { refuse: "a Saved Story takes a title and its files only" };
  }
  const w = whenOf(p.dest, post.dueAt, now);
  if (typeof w === "object") return { refuse: w.r,
    code: "operation-not-offered" };
  if (w) p.goLive = w;
  return p;
}
