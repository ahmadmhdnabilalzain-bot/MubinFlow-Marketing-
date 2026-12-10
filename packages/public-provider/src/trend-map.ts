// Turns the vendor's trend answers into small records. No name is
// kept: a creator becomes a short one-way key, enough to count
// distinct creators and nothing more ("store no people").
import { createHash } from "node:crypto";

export type TrendPost = {
  id: string; /** ISO instant the post was made. */ at: string;
  /** A one-way key of the creator, for distinct counts only. */
  creator: string; plays?: number;
};
export type TrendNews = { address: string; title: string };
type Item = Record<string, any>;

const text = (v: unknown, max: number): string =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

/** A one-way key: the same creator gives the same key; the name is
 * not recoverable from it. */
export const creatorKey = (name: string): string =>
  createHash("sha256").update(`trend:${name.toLowerCase()}`).digest("hex")
    .slice(0, 12);

function iso(v: unknown): string | undefined {
  const n = typeof v === "number" ? v * (v < 1e11 ? 1000 : 1)
    : typeof v === "string" && v !== "" ? Date.parse(v) : NaN;
  return Number.isFinite(n) && n > 0 ? new Date(n).toISOString()
    : undefined;
}

/** The post list of a hashtag, sound or feed answer. */
export function trendPostsOf(b: Item): { posts: TrendPost[];
  lost: number } {
  const l = b?.aweme_list ?? b?.items ?? b?.videos;
  const list: Item[] = Array.isArray(l) ? l : [];
  const out: TrendPost[] = [];
  for (const i of list) {
    const id = text(i?.aweme_id ?? i?.id, 80);
    const at = iso(i?.create_time);
    const who = text(i?.author?.unique_id ?? i?.author?.uid, 80);
    const plays = i?.statistics?.play_count;
    if (!id || !at || !who) continue;
    out.push({ id, at, creator: creatorKey(who),
      ...(Number.isFinite(plays) && plays >= 0 ? { plays } : {}) });
  }
  return { posts: out, lost: list.length - out.length };
}

/** The organic results of a search answer, as headlines. */
export function trendNewsOf(b: Item): TrendNews[] {
  const l = b?.results ?? b?.organic_results;
  const list: Item[] = Array.isArray(l) ? l : [];
  return list.flatMap((i) => {
    const address = text(i?.url, 500), title = text(i?.title, 300);
    return /^https:\/\//.test(address) && title ? [{ address, title }]
      : [];
  });
}

/** The next cursor, or none when the vendor says there is no more. */
export function trendNext(b: Item): string | undefined {
  if (b?.has_more === false) return undefined;
  const c = b?.cursor ?? b?.next_cursor;
  return (typeof c === "string" && c !== "") || typeof c === "number"
    ? String(c) : undefined;
}
