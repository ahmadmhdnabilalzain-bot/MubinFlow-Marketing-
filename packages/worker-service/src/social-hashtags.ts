// The hashtags of a social piece (LEDGER 4wm): written by the
// copywriter from the pack (UAE, sector, brand), kept inside each
// platform's own limit, and refused in words when a tag is banned or
// has nothing to do with the client. The limits follow
// skills/social-media-manager/frameworks/hashtags-and-keywords.md:
// Instagram five, Pinterest ten, Threads one, LinkedIn and X three;
// TikTok and the rest five (the recommendation reads the caption).
export const LIMITS: Record<string, number> = { instagram: 5,
  pinterest: 10, threads: 1, linkedin: 3, x: 3, tiktok: 5, facebook: 5,
  youtube: 5, snapchat: 5 };
export const DEFAULT_LIMIT = 5;

/** Tags that carry unsafe, spammy or follow-for-follow content, or
 * that mean nothing about a business. Lower case, no `#`. */
export const BANNED = ["followforfollow", "f4f", "like4like", "l4l",
  "followback", "followme", "likeforlike", "spamforspam", "s4s",
  "instalike", "tagsforlikes", "instagood", "picoftheday",
  "photooftheday", "love", "fyp", "viral", "explorepage"];

export type Basis = { business: string; sector: string;
  /** Words from the brief that make a tag related: products, place. */
  words?: string[] };
export type Verdict = { ok: true; tags: string[] }
  | { ok: false; faults: string[] };

export const limitOf = (platform: string): number =>
  LIMITS[platform] ?? DEFAULT_LIMIT;

/** The tag as written: no space, one `#`; Arabic letters kept. */
export function tidy(raw: string): string {
  return "#" + raw.trim().replace(/^#+/, "").replace(/[\s\-_.]+/g, "");
}

const stem = (s: string): string => s.toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "");

/** Words of a business name or sector that say nothing about it. */
const EMPTY = ["agency", "company", "business", "services", "service",
  "group", "with", "from", "their", "your", "more"];
/** A phrase whole, then each telling word of it: "marketing agency"
 * makes #DigitalMarketing related, not only #MarketingAgency. */
const wordsOf = (phrase: string): string[] => [stem(phrase),
  ...phrase.split(/[^\p{L}\p{N}]+/u).map(stem)
    .filter((w) => w.length > 3 && !EMPTY.includes(w))];

/** Whether a tag is about the client: its brand, its sector, a word of
 * its brief, or the UAE (the pack's three bands: broad, niche, brand). */
export function related(tag: string, b: Basis): boolean {
  const t = stem(tag);
  const known = [...[b.business, b.sector, ...(b.words ?? [])]
    .flatMap(wordsOf), "uae", "dubai",
    "abudhabi", "sharjah", "ajman", "rak", "fujairah", "ummalquwain",
    "الإمارات", "دبي", "أبوظبي", "الشارقة"].map(stem).filter(
    (k) => k.length > 2);
  return known.some((k) => t.includes(k) || (t.length > 3 && k.includes(t)));
}

/** The tags a piece may carry, or what is wrong in words. */
export function checkHashtags(tags: readonly string[] | undefined,
  platform: string, b: Basis): Verdict {
  const faults: string[] = [];
  const list = (tags ?? []).map(tidy);
  const limit = limitOf(platform);
  if (list.length === 0) faults.push("Write hashtags for this post: one "
    + "for the UAE, one for the sector and one for the brand.");
  if (list.length > limit) faults.push(`${platform} takes at most `
    + `${limit} hashtag${limit === 1 ? "" : "s"}; this post has `
    + `${list.length}.`);
  if (new Set(list.map((t) => t.toLowerCase())).size < list.length) {
    faults.push("A hashtag is used twice.");
  }
  for (const t of list) {
    if (t.length < 3 || t.length > 40) faults.push(`${t} is too short or `
      + "too long to be a hashtag.");
    else if (BANNED.includes(stem(t))) faults.push(`${t} is not allowed: `
      + "it is a banned or empty tag.");
    else if (!related(t, b)) faults.push(`${t} has nothing to do with `
      + "this business, its sector or the UAE.");
  }
  return faults.length ? { ok: false, faults } : { ok: true, tags: list };
}

/** The tags that stand, after the last try: a bad, double or surplus
 * tag is left out, never the whole post held for it (4yx). */
export function keptHashtags(tags: readonly string[] | undefined,
  platform: string, b: Basis): Verdict {
  const good = (tags ?? []).map(tidy).filter((t, i, all) =>
    all.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i
    && checkHashtags([t], platform, b).ok);
  return checkHashtags(good.slice(0, limitOf(platform)), platform, b);
}
