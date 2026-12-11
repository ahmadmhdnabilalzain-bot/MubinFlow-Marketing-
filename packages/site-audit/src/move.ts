// A site move, read from two live sites: crawl the old one and the
// new one, then map each old address to its best new address.
import { crawl } from "./crawl";
import { Fetcher } from "./fetch";
import { mapMove, toRules, type Mapping, type Profile } from "./mapper";
import type { RuleIssue } from "./redirects";
import { keyOf } from "./site";

export interface MoveOptions { oldUrl: string; newUrl: string;
  maxPages?: number; gapMs?: number; allowLocal?: boolean }

export interface Move { mappings: Mapping[];
  rules: { from: string; to: string }[]; issues: RuleIssue[];
  review: Mapping[]; oldPages: number; newPages: number }

async function profiles(f: Fetcher, url: string, max: number):
  Promise<Profile[]> {
  const c = await crawl(f, keyOf(url), max);
  return c.pages.map((p) => ({ url: p.finalUrl,
    ...(p.title ? { title: p.title } : {}),
    ...(p.h1[0] ? { h1: p.h1[0] } : {}), text: p.text }));
}

/** Reads both sites (read only, paced, robots obeyed) and maps them. */
export async function planMove(o: MoveOptions): Promise<Move> {
  const f = new Fetcher({ ...(o.gapMs !== undefined ? { gapMs: o.gapMs }
    : {}), ...(o.allowLocal ? { allowLocal: true } : {}) });
  const max = Math.min(Math.max(o.maxPages ?? 100, 1), 500);
  const olds = await profiles(f, o.oldUrl, max);
  const news = await profiles(f, o.newUrl, max);
  const mappings = mapMove(olds, news);
  return { mappings, ...toRules(mappings), oldPages: olds.length,
    newPages: news.length };
}

/** The rules as one "from to confidence" line each, for review. */
export const toTsv = (m: Move): string => m.mappings.filter(
  (x) => x.to !== null).map((x) => `${x.from}\t${x.to}\t${x.band}\t`
  + `${x.confidence}`).join("\n");
