// Search Console URL inspection, sitemaps and properties. URL
// inspection from https://developers.google.com/webmaster-tools/v1/
// urlInspection.index/inspect (read 2026-12-10): POST
// searchconsole.googleapis.com/v1/urlInspection/index:inspect with
// inspectionUrl and siteUrl; only the indexed version, not a live
// test. The quota (2,000 a day and 600 a minute for one property) is
// counted here before a call, from https://developers.google.com/
// webmaster-tools/limits. Read only.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { clean, texts, webAddress } from "./clean";
import { type OauthOptions, type Reader } from "./gsc-auth";
import { GSC_LIMITS, HOSTS } from "./gsc-limits";
import { at, bad, num, siteWhy, under } from "./gsc-site";
import { gscQuery, gscReader } from "./gsc-query";

export type Inspection = { url: string; site: string; readAt: string;
  verdict?: string; coverage?: string; robotsTxt?: string;
  indexing?: string; pageFetch?: string; crawledAs?: string;
  lastCrawl?: string; googleCanonical?: string; userCanonical?: string;
  sitemaps: string[]; mobileVerdict?: string; richResultsVerdict?: string;
  link?: string; source: "search-console"; notRead: NotRead[] };

const other = { perMinute: GSC_LIMITS.otherPerUserMinute };

export function gscInspect(reader: Reader, o: OauthOptions) {
  return async (_c: string, a: { url: string; site: string;
    languageCode?: string }) => {
    const why = siteWhy(a.site)
      ?? (!under(a.site, a.url) || a.url.length > 2000
        ? "the address must be under the property" : null);
    if (why) return bad(why);
    const r = await reader.begin().post({ service: "gsc", key:
      `gsc-inspect:${a.site}`, window: { perMinute:
        GSC_LIMITS.inspectPerSiteMinute, perDay:
        GSC_LIMITS.inspectPerSiteDay } },
    `${HOSTS.inspect}/urlInspection/index:inspect`,
    { inspectionUrl: a.url, siteUrl: a.site,
      ...(a.languageCode ? { languageCode: a.languageCode } : {}) });
    if (!r.ok) return r;
    return marketingOk({ inspection: inspection(r.json, a,
      at(o.now())) });
  };
}

function inspection(j: any, a: { url: string; site: string },
  readAt: string): Inspection {
  const res = j?.inspectionResult ?? {};
  const x = res.indexStatusResult ?? {};
  const notRead: NotRead[] = [];
  if (!res.indexStatusResult) notRead.push({ what: "index status",
    why: "the service gave no index status for this address" });
  const s = (v: unknown, n = 80) => clean(v, n) || undefined;
  const put = <T>(k: string, v: T | undefined) =>
    v === undefined ? {} : { [k]: v };
  const last = s(x.lastCrawlTime, 40);
  return { url: a.url, site: a.site, readAt, source: "search-console",
    ...put("verdict", s(x.verdict)), ...put("coverage",
      s(x.coverageState, 200)), ...put("robotsTxt", s(x.robotsTxtState)),
    ...put("indexing", s(x.indexingState)), ...put("pageFetch",
      s(x.pageFetchState)), ...put("crawledAs", s(x.crawledAs)),
    ...(last && Number.isFinite(Date.parse(last))
      ? { lastCrawl: last } : {}),
    ...put("googleCanonical", webAddress(x.googleCanonical) ?? undefined),
    ...put("userCanonical", webAddress(x.userCanonical) ?? undefined),
    sitemaps: texts(x.sitemap, 20, 500),
    ...put("mobileVerdict", s(res.mobileUsabilityResult?.verdict)),
    ...put("richResultsVerdict", s(res.richResultsResult?.verdict)),
    ...put("link", webAddress(res.inspectionResultLink) ?? undefined),
    notRead };
}

export type SitemapRow = { path: string; type?: string;
  lastSubmitted?: string; lastDownloaded?: string; isPending: boolean;
  isIndex: boolean; warnings?: number; errors?: number;
  contents: { type: string; submitted?: number; indexed?: number }[] };

export function gscSitemaps(reader: Reader, o: OauthOptions) {
  return async (_c: string, a: { site: string }) => {
    const why = siteWhy(a.site);
    if (why) return bad(why);
    const r = await reader.begin().get({ service: "gsc", key:
      "gsc-other", window: other }, `${HOSTS.gsc}/sites/${
      encodeURIComponent(a.site)}/sitemaps`);
    if (!r.ok) return r;
    const list = Array.isArray(r.json.sitemap) ? r.json.sitemap : [];
    return marketingOk({ site: a.site, readAt: at(o.now()),
      source: "search-console" as const,
      sitemaps: list.slice(0, 500).map(sitemap) });
  };
}

const count = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : v;
  return num(n) !== undefined && (n as number) >= 0 ? n as number
    : undefined;
};

function sitemap(m: any): SitemapRow {
  const t = clean(m?.type, 30), sub = clean(m?.lastSubmitted, 40);
  const dl = clean(m?.lastDownloaded, 40);
  const [w, e] = [count(m?.warnings), count(m?.errors)];
  return { path: clean(m?.path, 500), isPending: m?.isPending === true,
    isIndex: m?.isSitemapsIndex === true,
    ...(t ? { type: t } : {}),
    ...(sub ? { lastSubmitted: sub } : {}),
    ...(dl ? { lastDownloaded: dl } : {}),
    ...(w === undefined ? {} : { warnings: w }),
    ...(e === undefined ? {} : { errors: e }),
    contents: (Array.isArray(m?.contents) ? m.contents : []).slice(0, 10)
      .map((c: any) => ({ type: clean(c?.type, 30),
        ...(count(c?.submitted) === undefined ? {}
          : { submitted: count(c.submitted) }),
        ...(count(c?.indexed) === undefined ? {}
          : { indexed: count(c.indexed) }) })) };
}

export function gscSites(reader: Reader, o: OauthOptions) {
  return async (_c: string) => {
    const r = await reader.begin().get({ service: "gsc", key:
      "gsc-other", window: other }, `${HOSTS.gsc}/sites`);
    if (!r.ok) return r;
    const list = Array.isArray(r.json.siteEntry) ? r.json.siteEntry : [];
    return marketingOk({ readAt: at(o.now()),
      source: "search-console" as const,
      sites: list.slice(0, 500).map((s: any) => ({
        site: clean(s?.siteUrl, 500),
        permission: clean(s?.permissionLevel, 40) })) });
  };
}

/** Search Console, read only, for one client's sign-in. */
export function searchConsole(o: OauthOptions) {
  const reader = gscReader(o);
  return { query: gscQuery(reader, o), inspect: gscInspect(reader, o),
    sitemaps: gscSitemaps(reader, o), sites: gscSites(reader, o) };
}
