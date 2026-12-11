// List an account's posts, newest first. With a limit the study asks
// for the most recent posts only: it pages until it holds the limit
// plus a few extra (pinned posts come first and may be old), then
// sorts by date and keeps the newest. Without a limit it pages to the
// end, stopped only by a safety cap that is reported when hit.
import type { Post, PostSource } from "./types";

export const SAFETY_CAP = 2000;
/** The owner's choice (LEDGER 4ez/4fa): 30 most recent posts. */
export const STUDY_LIMIT = 30;
/** Extra posts gathered so pinned posts cannot push recent ones out. */
export const PINNED_ROOM = 3;

export interface Listing {
  posts: Post[];
  pages: number;
  /** The cap was hit while more posts remained: the list is partial. */
  capped: boolean;
  /** The source returned a cursor it had already given. */
  stalled: boolean;
  /** The limit asked for, or null when listing to the end. */
  limit: number | null;
  /** Every post of the account is in `posts` (none left out). */
  all: boolean;
}

export interface ListOptions {
  /** Keep only this many most recent posts. Absent: list to the end. */
  limit?: number;
  cap?: number;
}

const newestFirst = (a: Post, b: Post) =>
  Date.parse(b.takenAt) - Date.parse(a.takenAt);

export async function listPosts(source: PostSource, handle: string,
  o: ListOptions = {}): Promise<Listing> {
  const cap = o.cap ?? SAFETY_CAP;
  const want = o.limit === undefined ? cap
    : Math.min(cap, o.limit + PINNED_ROOM);
  const posts: Post[] = [];
  const seenIds = new Set<string>();
  const seenCursors = new Set<string>();
  let cursor: string | null = null;
  let pages = 0;
  const done = (end: boolean, capped: boolean, stalled: boolean) =>
    finish(posts, pages, { limit: o.limit, cap }, { end, capped, stalled });
  for (;;) {
    const page = await source.page(handle, cursor);
    pages += 1;
    for (const p of page.posts) {
      if (seenIds.has(p.id)) continue;
      seenIds.add(p.id);
      posts.push(p);
    }
    if (page.next === null) return done(true, false, false);
    if (seenCursors.has(page.next)) return done(false, false, true);
    if (posts.length >= want) {
      return done(false, o.limit === undefined, false);
    }
    seenCursors.add(page.next);
    cursor = page.next;
  }
}

function finish(gathered: Post[], pages: number,
  o: { limit: number | undefined; cap: number },
  s: { end: boolean; capped: boolean; stalled: boolean }): Listing {
  const { limit } = o;
  if (limit === undefined) {
    const posts = s.capped ? gathered.slice(0, o.cap) : gathered;
    return { posts, pages, capped: s.capped, stalled: s.stalled,
      limit: null, all: s.end };
  }
  const posts = [...gathered].sort(newestFirst).slice(0, limit);
  return { posts, pages, capped: false, stalled: s.stalled, limit,
    all: s.end && gathered.length <= limit };
}
