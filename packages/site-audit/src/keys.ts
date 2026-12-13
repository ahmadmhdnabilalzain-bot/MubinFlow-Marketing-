// Which pages get the browser: the home page and up to four key
// pages, from the paths given or else the home page's own links.
import { isArabicPage } from "./arabic";
import { keyOf } from "./site";
import type { Facts } from "./types";

/** Home first, then up to four others that were read and are pages. */
export function keyPages(pages: Facts[], start: string,
  given: string[] | undefined): string[] {
  const home = keyOf(start);
  const out = [home];
  const ok = new Set(pages.map((p) => keyOf(p.url)));
  const want = given && given.length > 0
    ? given.map((g) => keyOf(new URL(g, start).href))
    : (pages.find((p) => keyOf(p.url) === home)?.links ?? [])
      .map((l) => keyOf(l.href));
  for (const u of want) {
    if (out.length >= 5) break;
    const p = pages.find((q) => keyOf(q.url) === u);
    const fine = given && given.length > 0 ? true : ok.has(u);
    if (!out.includes(u) && fine && !(p && isArabicPage(p, pages))) {
      out.push(u);
    }
  }
  return out;
}
