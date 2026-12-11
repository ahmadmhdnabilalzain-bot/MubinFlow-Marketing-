// List every post of an account, paging to the end. The only stop
// other than the end is a safety cap, and hitting it is reported.
import type { Post, PostSource } from "./types";

export const SAFETY_CAP = 2000;

export interface Listing {
  posts: Post[];
  pages: number;
  /** The cap was hit while more posts remained: the list is partial. */
  capped: boolean;
  /** The source returned a cursor it had already given. */
  stalled: boolean;
}

export async function listPosts(source: PostSource, handle: string,
  cap = SAFETY_CAP): Promise<Listing> {
  const posts: Post[] = [];
  const seenIds = new Set<string>();
  const seenCursors = new Set<string>();
  let cursor: string | null = null;
  let pages = 0;
  for (;;) {
    const page = await source.page(handle, cursor);
    pages += 1;
    for (const p of page.posts) {
      if (seenIds.has(p.id)) continue;
      seenIds.add(p.id);
      posts.push(p);
    }
    if (page.next === null) return { posts, pages, capped: false,
      stalled: false };
    if (seenCursors.has(page.next)) return { posts, pages, capped: false,
      stalled: true };
    if (posts.length >= cap) return { posts: posts.slice(0, cap), pages,
      capped: true, stalled: false };
    seenCursors.add(page.next);
    cursor = page.next;
  }
}
