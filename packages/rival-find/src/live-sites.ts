// Live site reader over web-read: public addresses only, robots.txt
// obeyed, one request a second to a host. Off without a key.
import { read, type ReadOptions, type ReadResult }
  from "@payroll/marketing-web-read";
import { OFF } from "./live-search";
import type { SiteFacts, SiteReader } from "./types";

export const GAP_MS = 1000;
const LINE = /\/(collections?|category|categories|product-category|shop)\//i;

export type SiteOptions = { allowLocal?: boolean; gapMs?: number;
  /** Tests: stands in for web-read's `read`. */
  page?: (url: string, o: ReadOptions) => Promise<ReadResult> };

/** Names of the product lines a page links to on its own host. */
export function lineNames(r: ReadResult): string[] {
  const host = new URL(r.finalUrl).host;
  const names = new Set<string>();
  for (const l of r.links) {
    try {
      const u = new URL(l.href, r.finalUrl);
      if (u.host === host && LINE.test(u.pathname) && l.text.trim()) {
        names.add(l.text.trim());
      }
    } catch { /* not an address */ }
  }
  return [...names];
}

export function liveSites(key: string | undefined, o: SiteOptions = {}):
SiteReader {
  return { read: async (url): Promise<SiteFacts | undefined> => {
    if (!key) throw new Error(OFF);
    try {
      const r = await (o.page ?? read)(url, { obeyRobots: true,
        onlyMain: false, maxChars: 20000, gapMs: o.gapMs ?? GAP_MS,
        ...(o.allowLocal ? { allowLocal: true } : {}) });
      if (r.status === 0 || r.status >= 400) return undefined;
      return { url: r.finalUrl, name: r.title, text: r.markdown,
        links: r.links.map((l) => l.href), categories: lineNames(r) };
    } catch { return undefined; }
  } };
}
