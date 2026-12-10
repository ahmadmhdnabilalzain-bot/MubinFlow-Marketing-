// A rendered crawl of the client's own site within a page cap: each
// page is loaded in a browser window as a person would meet it, its
// links are read after the page's own script has run, its redirects
// are followed one hop at a time, and what an audit needs of it is
// read: status, title, canonical, robots mark, language, language
// links, JSON-LD texts. A page the site's robots.txt disallows for our
// agent is not fetched. Nothing is typed or sent.
import { MARKETING_SITE_LIMITS } from "@payroll/contract";
import type { Browser, Request } from "playwright-core";
import { makeGuard } from "./guard";
import { watch } from "./net";
import { allowed as mayFetch, type Robots } from "./audit-robots";
import { load, window, type SiteLookOptions } from "./session";

export type Hop = { from: string; status: number; to: string };
export type CrawlPage = {
  address: string; finalAddress: string; status: number; hops: Hop[];
  title: string; canonical: string | null; robotsMark: string | null;
  lang: string; links: string[]; words: number;
  hreflang: { lang: string; href: string }[]; jsonld: string[];
  refused: string | null;
};
export type Crawl = { pages: CrawlPage[]; skipped: { address: string;
  why: string }[]; capped: boolean };

/** The token our agent is known by in robots.txt. */
export const AGENT_TOKEN = "MubinFlow-SiteLook";

const FILE = /\.(pdf|jpe?g|png|gif|webp|svg|ico|zip|mp4|mp3|css|js|xml)$/i;

/** Read in the page, after its script has run. */
const readAudit = () => {
  const say = (s: string | null | undefined) => (s ?? "")
    .replace(/\s+/g, " ").trim();
  const meta = document.querySelector("meta[name=robots i]");
  return {
    title: say(document.title).slice(0, 300),
    canonical: document.querySelector("link[rel=canonical]")
      ?.getAttribute("href") ?? null,
    robotsMark: meta?.getAttribute("content") ?? null,
    lang: say(document.documentElement.getAttribute("lang")),
    links: [...document.querySelectorAll("a[href]")]
      .map((a) => (a as HTMLAnchorElement).href).slice(0, 500),
    words: (document.body?.innerText ?? "").split(/\s+/)
      .filter((w) => /[\p{L}\p{N}]/u.test(w)).length,
    hreflang: [...document.querySelectorAll(
      "link[rel=alternate][hreflang]")].slice(0, 60).map((l) => ({
      lang: l.getAttribute("hreflang") ?? "",
      href: l.getAttribute("href") ?? "" })),
    jsonld: [...document.querySelectorAll(
      "script[type='application/ld+json']")].slice(0, 20)
      .map((s) => (s.textContent ?? "").slice(0, 100_000)),
  };
};

async function hopsOf(last: Request | null) {
  const hops: Hop[] = [];
  let req = last?.redirectedFrom() ?? null;
  const chain = [];
  while (req !== null && chain.length < 20) {
    chain.push(req);
    req = req.redirectedFrom();
  }
  for (const r of chain.reverse()) {
    const rs = await r.response();
    hops.push({ from: r.url(), status: rs?.status() ?? 0,
      to: r.redirectedTo()?.url() ?? "" });
  }
  return hops;
}

/** The own links worth following, without fragments. */
export function followable(links: readonly string[],
  hosts: readonly string[]): string[] {
  const out = new Set<string>();
  for (const l of links) {
    try {
      const u = new URL(l);
      u.hash = "";
      if (/^https?:$/.test(u.protocol) && !FILE.test(u.pathname)
        && hosts.includes(u.hostname.toLowerCase())) out.add(u.href);
    } catch { /* not an address */ }
  }
  return [...out];
}

const blank = (address: string, refused: string): CrawlPage => ({
  address, finalAddress: address, status: 0, hops: [], title: "",
  canonical: null, robotsMark: null, lang: "", links: [], words: 0,
  hreflang: [], jsonld: [], refused });

async function one(o: SiteLookOptions, browser: Browser,
  refused: Map<string, string>, address: string,
  hosts: readonly string[]): Promise<CrawlPage> {
  const w = await window(browser, "desktop");
  try {
    const net = await watch(w.context, w.page, makeGuard(hosts, o));
    net.refused = refused;
    let last: Request | null = null;
    w.page.on("response", (r) => {
      if (r.request().isNavigationRequest()
        && r.frame() === w.page.mainFrame()) last = r.request();
    });
    const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    const status = await load(w.page, address, net, secs * 1000)
      .catch((e: Error) => e);
    if (status instanceof Error) {
      return blank(address, status.message.split("\n")[0]!.slice(0, 200));
    }
    const res = await w.page.evaluate(readAudit);
    return { address, finalAddress: w.page.url(), status,
      hops: await hopsOf(last), ...res, refused: null };
  } finally {
    await w.context.close().catch(() => undefined);
  }
}

/** Crawls in an open browser from `seeds` (the first is the start),
 * at most `cap` pages, on `hosts` only. */
export async function crawlWith(o: SiteLookOptions, browser: Browser,
  refused: Map<string, string>, seeds: readonly string[],
  hosts: readonly string[], cap: number, robots: Robots | null):
  Promise<Crawl> {
  const seen = new Set(seeds.map((s) => new URL(s).href));
  const todo = [...seen];
  const out: Crawl = { pages: [], skipped: [], capped: false };
  while (todo.length > 0) {
    const next = todo.shift() as string;
    const u = new URL(next);
    if (robots !== null && !mayFetch(robots, AGENT_TOKEN,
      u.pathname + u.search)) {
      out.skipped.push({ address: next, why: "robots.txt disallows" });
      continue;
    }
    if (out.pages.length >= cap) { out.capped = true; break; }
    const p = await one(o, browser, refused, next, hosts);
    out.pages.push(p);
    for (const l of followable(p.links, hosts)) {
      if (!seen.has(l)) { seen.add(l); todo.push(l); }
    }
  }
  return out;
}
