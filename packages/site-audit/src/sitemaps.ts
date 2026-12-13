// robots.txt and the sitemaps it names (or /sitemap.xml), read once.
import { parseSitemap, type Sitemap } from "../../site-look/src/audit-sitemap";
import type { Fetcher, RobotsInfo } from "./fetch";
import { stripWww } from "./site";

export interface MapRead { url: string; status: number;
  parsed: Sitemap | null }

export interface Files { robots: RobotsInfo; maps: MapRead[];
  urls: string[] }

/** Reads robots.txt, then each sitemap (indexes one level deep). */
export async function readFiles(f: Fetcher, start: string): Promise<Files> {
  const u = new URL(start);
  const robots = await f.robotsOf(u.origin);
  const hosts = [stripWww(u.hostname), `www.${stripWww(u.hostname)}`];
  const todo = [...new Set([...robots.robots.sitemaps,
    new URL("/sitemap.xml", u.origin).href])];
  const maps: MapRead[] = [];
  const urls: string[] = [];
  while (todo.length > 0 && maps.length < 6) {
    const url = todo.shift() as string;
    const m = await readOne(f, url, hosts);
    maps.push(m);
    if (m.parsed?.kind === "index") todo.push(...m.parsed.entries
      .map((e) => e.loc));
    if (m.parsed?.kind === "urlset") urls.push(...m.parsed.entries
      .map((e) => e.loc));
  }
  return { robots, maps, urls };
}

async function readOne(f: Fetcher, url: string, hosts: string[]):
  Promise<MapRead> {
  try {
    const g = await f.get(url, "GET", false);
    const ok = g.status >= 200 && g.status < 300;
    return { url, status: g.status,
      parsed: ok ? parseSitemap(g.body, hosts) : null };
  } catch { return { url, status: 0, parsed: null }; }
}
