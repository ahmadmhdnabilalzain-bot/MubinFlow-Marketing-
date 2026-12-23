// `crawl`: breadth-first over one host, each page through `read`,
// robots.txt obeyed, one request a second to the host. Pages and
// depth are capped; include and exclude are path patterns, where `*`
// stands for any run of characters.
import { sameSite } from "./deny";
import { read } from "./read";
import {
  MAX_CRAWL_PAGES, type CrawlOptions, type CrawlResult, type ReadResult,
} from "./types";

const ACTING = new RegExp("/(log-?in|sign-?in|sign-?up|register|log-?out"
  + "|cart|checkout|buy|unsubscribe|confirm|subscribe)(/|$|\\?)", "i");

function pattern(p: string): RegExp {
  return new RegExp("^" + p.split("*").map((x) =>
    x.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*"));
}

function wanted(path: string, inc: RegExp[], exc: RegExp[]): string | null {
  if (ACTING.test(path)) return "a link that acts";
  if (exc.some((r) => r.test(path))) return "excluded";
  if (inc.length > 0 && !inc.some((r) => r.test(path))) return "not included";
  return null;
}

type Item = { u: string; d: number };

function enqueue(r: ReadResult, d: number, host: string, seen: Set<string>,
  queue: Item[], skipped: { url: string; why: string }[],
  inc: RegExp[], exc: RegExp[]) {
  for (const l of r.links) {
    const a = new URL(l.href);
    if (!sameSite(a.hostname, host) || seen.has(a.href)) continue;
    seen.add(a.href);
    const why = wanted(a.pathname, inc, exc);
    if (why !== null) skipped.push({ url: a.href, why });
    else queue.push({ u: a.href, d });
  }
}

/** Reads up to `limit` pages (at most 50) to `depth` links deep. */
export async function crawl(url: string, o: CrawlOptions = {}):
  Promise<CrawlResult> {
  const limit = Math.min(o.limit ?? 10, MAX_CRAWL_PAGES);
  const inc = (o.include ?? []).map(pattern);
  const exc = (o.exclude ?? []).map(pattern);
  const host = new URL(url).hostname;
  const queue: Item[] = [{ u: url, d: 0 }];
  const seen = new Set<string>([url]);
  const pages: ReadResult[] = [];
  const skipped: { url: string; why: string }[] = [];
  while (queue.length > 0 && pages.length < limit) {
    const { u, d } = queue.shift() as Item;
    try {
      const r = await read(u, { ...o, obeyRobots: true });
      pages.push(r);
      if (d < (o.depth ?? 2)) {
        enqueue(r, d + 1, host, seen, queue, skipped, inc, exc);
      }
    } catch (e) { skipped.push({ url: u, why: (e as Error).message }); }
  }
  return { url, pages, skipped, notes: [] };
}
