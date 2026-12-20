// Loads a LIVE site by address for the SEO and GEO gates (LEDGER 4tc):
// crawls from the home page and the sitemap, reads the root files, and
// probes what a built folder cannot show: the real status of a missing
// address, the answer given to each named bot, and the http and www
// redirects. Reads only; no form is sent, nothing is posted.
import { pageRecord } from './seo-geo-site.mjs';
import { BOTS } from './seo-geo-robots.mjs';

const UA = 'Mozilla/5.0 (compatible; MubinFlowSeoGeoCheck/1.0)';
const hdrs = (r) => Object.fromEntries([...r.headers].map(([k, v]) =>
  [k.toLowerCase(), v]));

async function get(fetchFn, url, ua = UA) {
  try {
    const r = await fetchFn(url, { redirect: 'manual',
      headers: { 'user-agent': ua }, signal: AbortSignal.timeout(15000) });
    const body = await r.text();
    return { status: r.status, headers: hdrs(r), body };
  } catch { return { status: 0, headers: {}, body: '' }; }
}

const locs = (xml) => [...(xml ?? '').matchAll(
  /<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

async function sitemapUrls(fetchFn, origin, text) {
  const out = [];
  for (const l of locs(text)) {
    if (/\.xml(\?|$)/i.test(l) && l.startsWith(origin)) {
      const r = await get(fetchFn, l);
      out.push(...locs(r.body));
    } else out.push(l);
  }
  return out;
}

async function crawl(fetchFn, origin, seeds, limit) {
  const seen = new Map();
  const queue = [...seeds];
  while (queue.length && seen.size < limit) {
    const url = queue.shift().split('#')[0];
    if (seen.has(url) || !url.startsWith(`${origin}/`)) continue;
    const r = await get(fetchFn, url);
    seen.set(url, r);
    const ct = r.headers['content-type'] ?? '';
    if (r.status !== 200 || !/html/i.test(ct || 'text/html')) continue;
    const rec = pageRecord(url, r.body, r.status, r.headers);
    for (const l of rec.p.links) {
      try {
        const u = new URL(l.href, url);
        if (u.origin === origin && !/\.[a-z0-9]{2,5}$/i.test(u.pathname)) {
          queue.push(u.origin + u.pathname + u.search);
        }
      } catch { /* not an address */ }
    }
  }
  return seen;
}

async function probes(fetchFn, origin) {
  const host = new URL(origin).host;
  const missing = await get(fetchFn,
    `${origin}/zz-seo-geo-missing-${Date.now().toString(36)}/`);
  const bots = {};
  for (const b of BOTS) bots[b.token] = (await get(fetchFn, `${origin}/`,
    b.ua)).status;
  const http = await get(fetchFn, `http://${host}/`);
  const alt = host.startsWith('www.') ? host.slice(4) : `www.${host}`;
  const other = await get(fetchFn, `https://${alt}/`);
  return { missing: missing.status, bots, http: { status: http.status,
    to: http.headers.location ?? '' }, other: { host: alt,
    status: other.status, to: other.headers.location ?? '' } };
}

/** Loads a live site. `opts`: { fetchFn, limit, config }. */
export async function loadUrl(base, opts = {}) {
  const fetchFn = opts.fetchFn ?? fetch;
  const origin = new URL(base).origin;
  const rd = async (p) => {
    const r = await get(fetchFn, origin + p);
    return r.status === 200 ? r.body : null;
  };
  const files = { robots: await rd('/robots.txt'),
    sitemap: await rd('/sitemap.xml'), llms: await rd('/llms.txt'),
    llmsFull: await rd('/llms-full.txt'), redirects: null,
    headersFile: null };
  const urls = await sitemapUrls(fetchFn, origin, files.sitemap);
  const seen = await crawl(fetchFn, origin,
    [`${origin}/`, ...urls], opts.limit ?? 150);
  const statuses = {};
  const pages = [];
  for (const [url, r] of seen) {
    statuses[url] = r.status;
    if (r.status === 200) pages.push(pageRecord(url, r.body, 200,
      r.headers));
  }
  const rec = { mode: 'url', origin, config: opts.config ?? {}, pages,
    notFound: null, files, statuses, assets: new Set(),
    probes: await probes(fetchFn, origin) };
  await fillStatuses(fetchFn, rec);
  return rec;
}

/** Statuses of every other internal address the pages point to. */
async function fillStatuses(fetchFn, site) {
  const want = new Set();
  for (const pg of site.pages) {
    const raw = [...pg.p.links.map((l) => l.href),
      ...pg.p.imgs.map((i) => i.src), pg.p.meta['og:image']];
    for (const r of raw) {
      try {
        const u = new URL(r, pg.url);
        if (u.origin === site.origin) want.add(u.origin + u.pathname
          + u.search);
      } catch { /* skip */ }
    }
  }
  let n = 0;
  for (const url of want) {
    if (site.statuses[url] !== undefined || n++ >= 400) continue;
    site.statuses[url] = (await get(fetchFn, url)).status;
  }
}
