// `map`: a site's addresses, from the sitemaps robots.txt names,
// /sitemap.xml (indexes followed, a few files only) and the links of
// the start page. Same host only; a search word filters; capped.
import { parseSitemap, UNREACHABLE }
  from "@payroll/marketing-site-look";
import { sameSite } from "./deny";
import { read } from "./read";
import { robotsOf } from "./robots";
import { safeFetch, type SafeOptions } from "./safe";
import type { MapOptions, MapResult } from "./types";

const MAX_FILES = 8;

async function sitemapUrls(start: string, host: string, o: SafeOptions,
  notes: string[]): Promise<string[]> {
  const queue = [start];
  const out: string[] = [];
  const done = new Set<string>();
  while (queue.length > 0 && done.size < MAX_FILES) {
    const next = queue.shift() as string;
    if (done.has(next)) continue;
    done.add(next);
    const f = await safeFetch(next, { ...o, accept: "application/xml,*/*",
      maxBytes: 10 * 1024 * 1024 }).catch(() => null);
    if (f === null || f.status >= 300) continue;
    const bare = host.replace(/^www\./, "");
    const s = parseSitemap(f.body.toString("utf8"), [bare, `www.${bare}`]);
    if (s.kind === "bad") { notes.push(`${next}: not a sitemap`); continue; }
    for (const e of s.entries) (s.kind === "index" ? queue : out).push(e.loc);
  }
  return out;
}

/** The addresses of a site, de-duplicated, on the start host. */
export async function map(url: string, o: MapOptions = {}):
  Promise<MapResult> {
  const u = new URL(url);
  const so: SafeOptions = { ...(o.allowLocal ? { allowLocal: true } : {}),
    ...(o.gapMs !== undefined ? { gapMs: o.gapMs } : {}) };
  const notes: string[] = [];
  const { robots, unreachable } = await robotsOf(u.origin, so);
  if (unreachable) return { url, urls: [], notes: [UNREACHABLE] };
  const starts = robots.sitemaps.length > 0 ? robots.sitemaps
    : [`${u.origin}/sitemap.xml`];
  const found = new Set<string>([u.href]);
  for (const s of starts.slice(0, 3)) {
    for (const a of await sitemapUrls(s, u.hostname, so, notes)) {
      found.add(a);
    }
  }
  const page = o.sitemapOnly ? null
    : await read(url, { ...o, onlyMain: false })
      .catch((e: Error) => { notes.push(`start page: ${e.message}`);
        return null; });
  for (const l of page?.links ?? []) found.add(l.href);
  const w = o.search?.toLowerCase();
  const urls = [...found].filter((a) => {
    try { return sameSite(new URL(a).hostname, u.hostname); } catch {
      return false;
    }
  }).filter((a) => w === undefined || a.toLowerCase().includes(w))
    .slice(0, o.limit ?? 1000);
  return { url, urls, notes };
}
