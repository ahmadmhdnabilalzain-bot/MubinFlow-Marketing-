// Technical gates of the SEO and GEO blacklist (LEDGER 4tc), items
// 1 to 3, 7, 8, 10, 11, 13, 19, 64 and 97. Each gate takes the loaded
// site and returns [{ where, message }]; an empty list is a pass.
import { BOTS, allowed, parseRobots } from './seo-geo-robots.mjs';
import { byKey, indexable, isNoindex, isPreview, localeOf, msg, pathKey,
  rx } from './seo-geo-util.mjs';

const WIDGET = rx(['intercom', 'drift\\.com', 'crisp\\.chat', 'tawk\\.to',
  'zendesk', 'livechat', 'tidio', 'hubspot', 'olark', 'freshchat',
  'chat-widget', 'chatbot', 'cookiebot', 'onetrust']);
const NOT_FOUND = /not found|page missing|\b404\b|غير موجود|لم يتم العثور/i;

export const robotsBots = (site) => {
  if (site.files.robots === null) return [msg('site', 'no robots.txt')];
  const g = parseRobots(site.files.robots);
  const out = BOTS.filter((b) => !allowed(g, b.token, '/'))
    .map((b) => msg('robots.txt', `${b.token} is blocked from /`));
  for (const [tok, st] of Object.entries(site.probes.bots ?? {})) {
    if (st === 0 || st >= 400) out.push(msg(site.origin,
      `${tok} gets status ${st} (firewall or WAF block)`));
  }
  return out;
};

export const robotsAssets = (site) => {
  const g = parseRobots(site.files.robots);
  const out = [];
  for (const pg of site.pages) {
    for (const a of pg.p.assets) {
      try {
        const u = new URL(a, pg.url);
        if (u.origin === site.origin && !allowed(g, 'Googlebot', u.pathname)) {
          out.push(msg(pg.url, `robots.txt blocks layout asset ${u.pathname}`));
        }
      } catch { /* skip */ }
    }
  }
  return out;
};

export const servedHtml = (site) => indexable(site).flatMap((pg) => {
  const e = [];
  if (pg.p.rootEmpty) e.push(msg(pg.url, 'empty app root: the content '
    + 'is built in the browser, not served'));
  if (pg.p.words < 80) e.push(msg(pg.url, `only ${pg.p.words} words are `
    + 'served in the HTML, want at least 80'));
  return e;
});

export const coreInDom = (site) => indexable(site)
  .filter((pg) => pg.p.emptyPanels > 0)
  .map((pg) => msg(pg.url, `${pg.p.emptyPanels} tab, accordion or lazy `
    + 'panel has no text in the served HTML'));

export const topOfDom = (site) => indexable(site).flatMap((pg) => {
  const e = [];
  if (WIDGET.test(pg.p.topRaw)) e.push(msg(pg.url,
    'a chat, consent or third-party widget sits ahead of the first h1'));
  const lead = pg.p.top
    .replace(/<(nav|header|aside)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  if (lead > 25) e.push(msg(pg.url,
    `${lead} words of text come before the first h1`));
  return e;
});

function canonicalOne(site, pg) {
  const c = pg.p.canonicals;
  if (c.length !== 1) return [msg(pg.url, `${c.length} canonical tags, `
    + 'want exactly 1')];
  const e = [];
  let u;
  try { u = new URL(c[0]); } catch {
    return [msg(pg.url, `canonical ${c[0]} is not an absolute address`)];
  }
  if (u.origin !== site.origin) e.push(msg(pg.url, `canonical ${c[0]} `
    + `is not on ${site.origin} (http, https or www split)`));
  if (pathKey(c[0]) !== pathKey(pg.url)) e.push(msg(pg.url,
    `canonical ${c[0]} is not the page itself`));
  return e;
}

export const canonicalSelf = (site) => {
  const e = indexable(site).flatMap((pg) => canonicalOne(site, pg));
  const { http, other } = site.probes;
  if (http && !(http.status >= 300 && http.status < 400
    && http.to.startsWith('https://'))) {
    e.push(msg(site.origin, 'http does not redirect to https'));
  }
  if (other && other.status >= 200 && other.status < 300) {
    e.push(msg(`https://${other.host}/`, 'the www and non-www hosts '
      + 'both answer 200 instead of one redirecting to the other'));
  }
  return e;
};

export const canonicalPerLang = (site) => indexable(site).flatMap((pg) => {
  const loc = localeOf(pg);
  const c = pg.p.canonicals[0];
  if (!loc || !c) return [];
  return localeOf({ path: new URL(c, pg.url).pathname }) === loc ? []
    : [msg(pg.url, `a ${loc} page canonical points to ${c}: each `
      + 'language version must be self-canonical')];
});

export const previewNoindex = (site) => {
  if (!isPreview(site)) return [];
  const all = site.notFound ? [...site.pages, site.notFound] : site.pages;
  const open = (site.files.headersFile ?? '').toLowerCase()
    .includes('x-robots-tag: noindex');
  return all.filter((pg) => !isNoindex(pg) && !open).map((pg) => msg(
    pg.url, 'a preview or staging address is open to indexing: add '
    + 'noindex (meta tag or X-Robots-Tag header)'));
};

export const hashRoutes = (site) => site.pages.flatMap((pg) => {
  const ids = new Set(pg.p.ids);
  const out = [];
  for (const l of pg.p.links) {
    const h = l.href ?? '';
    if (/^#\//.test(h)) out.push(msg(pg.url, `hash route ${h}`));
    else if (/^(https?:\/\/[^/]+)?\/#[\w-]/.test(h)) out.push(msg(pg.url,
      `hash address ${h} stands for a page: use a clean slug`));
    else if (/^#[\w-]+$/.test(h) && !ids.has(h.slice(1))) out.push(msg(
      pg.url, `link ${h} has no element with that id`));
  }
  return out;
});

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
  .map((m) => m[1]);

export const sitemapClean = (site) => {
  if (site.files.sitemap === null) return [msg('site', 'no sitemap.xml')];
  const map = byKey(site);
  const seen = new Set();
  const e = [];
  for (const l of locs(site.files.sitemap)) {
    if (seen.has(l)) e.push(msg('sitemap.xml', `${l} is listed twice`));
    seen.add(l);
    const pg = map.get(pathKey(l));
    const st = site.statuses[l];
    if (!l.startsWith(`${site.origin}/`)) e.push(msg('sitemap.xml',
      `${l} is off the site`));
    else if (st !== undefined && st !== 200) e.push(msg('sitemap.xml',
      `${l} answers ${st}, only 200 pages belong in a sitemap`));
    else if (pg?.p.redirect) e.push(msg('sitemap.xml', `${l} redirects`));
    else if (pg && isNoindex(pg)) e.push(msg('sitemap.xml',
      `${l} is noindex`));
    else if (pg && pathKey(pg.p.canonicals[0] ?? '') !== pathKey(l)) {
      e.push(msg('sitemap.xml', `${l} is not its own canonical`));
    }
  }
  for (const pg of indexable(site)) {
    if (![...seen].some((l) => pathKey(l) === pathKey(pg.url))) {
      e.push(msg(pg.url, 'indexable page missing from sitemap.xml'));
    }
  }
  return e;
};

export const realNotFound = (site) => {
  const e = [];
  if (site.mode === 'url') {
    if (site.probes.missing !== 404) e.push(msg(site.origin, 'a missing '
      + `address answers ${site.probes.missing}, want 404`));
  } else if (!site.notFound) e.push(msg('site', 'no 404.html page'));
  for (const pg of site.pages) {
    const h = pg.p.headings.find((x) => x.level === 1)?.text ?? '';
    if (NOT_FOUND.test(pg.p.title) || NOT_FOUND.test(h)) e.push(msg(pg.url,
      'a 200 page says it is not found (soft 404)'));
  }
  return e;
};
