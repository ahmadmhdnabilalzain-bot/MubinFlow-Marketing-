// Orphan pages: pages the sitemap lists that no other page links to.
import type { Crawl } from "./crawl";
import { keyOf } from "./site";

/** Sitemap pages read by the crawl with no inbound link from another
 *  page. Empty when the crawl hit its cap: unread pages may link. */
export function orphans(c: Crawl): string[] {
  if (c.capped) return [];
  const listed = new Set(c.files.urls.map((u) => keyOf(u)));
  const out: string[] = [];
  for (const p of c.pages) {
    const key = keyOf(p.finalUrl);
    if (!listed.has(key) && !listed.has(keyOf(p.url))) continue;
    const from = (c.refs.get(key) ?? []).filter((x) => x !== key
      && x !== keyOf(p.url));
    const first = c.pages[0];
    if (from.length === 0 && p !== first) out.push(key);
  }
  return out;
}
