// The multi-page audit of one site: robots.txt, its sitemaps, llms.txt
// and a rendered crawl within a page cap, read in one locked browser,
// then the findings. Only the client's own hosts are read; every
// request goes through the guard and the door of the look.
import { MARKETING_SITE_LIMITS } from "@payroll/contract";
import type { Browser } from "playwright-core";
import { crawlWith, type Crawl } from "./audit-crawl";
import { findingsOf, type AuditFinding, type Files } from "./audit-findings";
import { parseLlms } from "./audit-llms";
import {
  CRAWLERS, crawlerReport, parseRobots, readStatus, robotsFor, type CrawlerRow,
} from "./audit-robots";
import { parseSitemap } from "./audit-sitemap";
import { withBrowser } from "./browse";
import { makeGuard } from "./guard";
import { watch } from "./net";
import { Failed, window, type SiteLookOptions } from "./session";

export type AuditOptions = SiteLookOptions & {
  /** Most pages the crawl reads; 25 if unset, never above 200. */
  cap?: number;
};

export type AuditReport = {
  start: string; hosts: string[]; files: Files;
  crawlers: CrawlerRow[]; crawl: Crawl; findings: AuditFinding[];
  note: string;
};

const NOTE = "A reading of one visit, within the rules we hold; it does "
  + "not say the site is compliant or accepted by any search engine.";
const TEXT_MAX = 2_000_000;

/** A file of the site as text: status and body, never a throw. */
async function fetchFile(o: SiteLookOptions, browser: Browser,
  refused: Map<string, string>, address: string,
  hosts: readonly string[]) {
  const w = await window(browser, "desktop");
  try {
    const net = await watch(w.context, w.page, makeGuard(hosts, o));
    net.refused = refused;
    const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    const r = await w.page.goto(address, { waitUntil: "load",
      timeout: secs * 1000 }).catch((e: Error) => e.message
      .includes("ERR_TOO_MANY_REDIRECTS") ? "endless" as const : null);
    // redirects without end count as no file (RFC 9309)
    if (r === "endless") return { status: 404, text: "" };
    if (r === null || !hosts.includes(new URL(w.page.url()).hostname
      .toLowerCase())) return { status: 0, text: "" };
    const ok = r.status() < 400;
    return { status: r.status(), text: ok
      ? (await r.text().catch(() => "")).slice(0, TEXT_MAX) : "" };
  } finally {
    await w.context.close().catch(() => undefined);
  }
}

async function sitemapsOf(o: SiteLookOptions, b: Browser,
  refused: Map<string, string>, first: string[],
  hosts: readonly string[]): Promise<Files["sitemaps"]> {
  const out: Files["sitemaps"] = [];
  const todo = [...first];
  const seen = new Set(todo);
  while (todo.length > 0 && out.length < 10) {
    const address = todo.shift() as string;
    const got = await fetchFile(o, b, refused, address, hosts);
    const parsed = got.status >= 400 || got.status === 0 ? null
      : parseSitemap(got.text, hosts);
    out.push({ address, status: got.status,
      parsed: parsed !== null && parsed.kind !== "bad" ? parsed : null });
    if (parsed?.kind === "index") for (const e of parsed.entries) {
      if (!seen.has(e.loc)) { seen.add(e.loc); todo.push(e.loc); }
    }
  }
  return out;
}

/** True if the text is a web address on one of the hosts. */
function ownAddress(a: string, hosts: readonly string[]) {
  try {
    const u = new URL(a);
    return /^https?:$/.test(u.protocol)
      && hosts.includes(u.hostname.toLowerCase());
  } catch { return false; }
}

/** Audits a site from `start`; `hosts` are the client's own hosts. */
export async function auditSite(o: AuditOptions, start: string,
  hosts: readonly string[]): Promise<AuditReport> {
  const cap = Math.min(Math.max(o.cap ?? 25, 1), 200);
  const origin = new URL(start).origin;
  try {
    return await withBrowser(o, async (browser, refused) => {
      const get = (p: string) => fetchFile(o, browser, refused,
        new URL(p, origin).href, hosts);
      const rob = await get("/robots.txt");
      // no answer or a server fault: everything is off limits (RFC 9309)
      const robots = readStatus(rob.status) === "none-all-allowed" ? null
        : robotsFor(rob.status, rob.text);
      const maps = await sitemapsOf(o, browser, refused,
        [...new Set([...(robots?.sitemaps ?? []),
          new URL("/sitemap.xml", origin).href])], hosts);
      const found = maps.filter((m) => m.parsed !== null);
      const llm = await get("/llms.txt");
      const files: Files = { robots: { status: rob.status, parsed: robots },
        sitemaps: found.length > 0 ? found : maps.filter((m) =>
          m.status !== 404 && m.status !== 0),
        llms: { status: llm.status, parsed: llm.status === 200
          ? parseLlms(llm.text) : null } };
      const seeds = [start, ...found.flatMap((m) =>
        m.parsed?.kind === "urlset" ? m.parsed.entries.map((e) => e.loc)
          : [])].filter((a) => ownAddress(a, hosts));
      const crawl = await crawlWith(o, browser, refused, seeds, hosts,
        cap, robots);
      const paths = ["/", ...crawl.pages.map((p) =>
        new URL(p.address).pathname)];
      return { start, hosts: [...hosts], files,
        crawlers: crawlerReport(robots ?? parseRobots(""),
          [...new Set(paths)], CRAWLERS),
        crawl, findings: findingsOf(files, crawl), note: NOTE };
    });
  } catch (e) {
    throw e instanceof Failed ? e : new Failed(String(
      (e as Error).message).split("\n")[0]!.slice(0, 300));
  }
}
