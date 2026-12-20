// Reach gates of the SEO and GEO blacklist (LEDGER 4tc): the llms
// files (4 to 6), slugs and crawl traps (17, 18, 44), click depth (12),
// login walls (16), thin public sites (99) and orphans (84).
import { byKey, indexable, internalLinks, localeOf, msg, pathKey, rx }
  from './seo-geo-util.mjs';

const DAY = 86400000;
const MAX_STALE_DAYS = 120;
const MAX_LLMS_LINKS = 30;
const NOISE = rx(['\\/(tag|tags|category|categories|author|archive|page'
  + '|feed)\\/', 'privacy', 'terms', 'cookie', 'legal', 'disclaimer']);

const stamp = (t) => /last updated:\s*(\d{4}-\d{2}-\d{2})/i.exec(t)?.[1];

export const llmsPresent = (site) => {
  const e = [];
  for (const [k, f] of [['llms', 'llms.txt'], ['llmsFull', 'llms-full.txt']]) {
    const t = site.files[k];
    if (t === null) e.push(msg('site', `no ${f}`));
    else if (!/^#\s+\S/m.test(t)) e.push(msg(f, 'no Markdown title'));
  }
  const a = site.files.llms;
  const b = site.files.llmsFull;
  if (a && b && b.length <= a.length) e.push(msg('llms-full.txt',
    'is no fuller than llms.txt'));
  return e;
};

export const llmsCurated = (site) => {
  const t = site.files.llms;
  if (t === null) return [];
  const urls = [...t.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  const map = byKey(site);
  const e = [];
  if (urls.length > MAX_LLMS_LINKS) e.push(msg('llms.txt',
    `${urls.length} links, keep it to the ${MAX_LLMS_LINKS} best`));
  for (const u of urls) {
    const pg = map.get(pathKey(u));
    if (NOISE.test(u)) e.push(msg('llms.txt', `${u} is boilerplate or an `
      + 'archive, not a core page'));
    else if (u.startsWith(site.origin) && !pg
      && site.statuses[u] !== undefined && site.statuses[u] !== 200) {
      e.push(msg('llms.txt', `${u} is not a page of the site`));
    }
    else if (pg && (pg.p.redirect || /noindex/.test(pg.p.robots))) {
      e.push(msg('llms.txt', `${u} is not an indexable page`));
    }
  }
  return e;
};

export const llmsDated = (site) => {
  const now = site.config.now ?? Date.now();
  const e = [];
  for (const [k, f] of [['llms', 'llms.txt'], ['llmsFull', 'llms-full.txt']]) {
    if (site.files[k] === null) continue;
    const d = stamp(site.files[k]);
    const at = d ? Date.parse(d) : NaN;
    if (!d || Number.isNaN(at)) e.push(msg(f, 'no "Last updated: '
      + 'YYYY-MM-DD" line'));
    else if (at > now + DAY) e.push(msg(f,
      `last updated ${d} is in the future`));
    else if (now - at > MAX_STALE_DAYS * DAY) e.push(msg(f,
      `last updated ${d} is over ${MAX_STALE_DAYS} days old`));
  }
  return e;
};

const GENERIC = rx(['^(p|post|page|item|article|entry)-?\\d+$', '^\\d+$',
  '^[0-9a-f]{12,}$', '^[a-z]*\\d{5,}']);
export const slugs = (site) => indexable(site).flatMap((pg) => {
  const u = new URL(pg.url);
  const e = [];
  if (/[?&](id|p|post|page_id)=/i.test(u.search)) e.push(msg(pg.url,
    'the address carries an id parameter'));
  for (const seg of u.pathname.split('/').filter(Boolean)) {
    const s = decodeURIComponent(seg).replace(/\.html?$/i, '');
    if (GENERIC.test(s)) e.push(msg(pg.url, `slug "${s}" is an id or `
      + 'a number, not words'));
    else if (/[A-Z_%\s]/.test(s)) e.push(msg(pg.url, `slug "${s}" has `
      + 'capitals, underscores or spaces'));
  }
  return e;
});

const TRAP = rx(['^(sort|order|filter|orderby|month|year|date|day|view'
  + '|session|sid|calendar|cat|tag)']);
export const crawlTraps = (site) => site.pages.flatMap((pg) =>
  internalLinks(site, pg).flatMap((l) => {
    const q = new URL(l.url).searchParams;
    const keys = [...q.keys()];
    if (keys.some((k) => TRAP.test(k)) || keys.length >= 2) {
      return [msg(pg.url, `link ${l.url} makes a parameter address a `
        + 'crawler can multiply without end')];
    }
    return [];
  }));

export const pagination = (site) => site.pages.flatMap((pg) => {
  const e = internalLinks(site, pg).filter((l) => /[?&]page=\d|\/page\/\d/i
    .test(l.url)).map((l) => msg(pg.url,
    `link ${l.url} splits one guide over paginated addresses`));
  if (/<link[^>]+rel=["'](next|prev)["']/i.test(pg.html)) e.push(msg(pg.url,
    'rel next or prev: a guide is split over several pages'));
  return e;
});

function depths(site) {
  const map = byKey(site);
  const start = [...map.values()].filter((pg) => ['/', '/en/', '/ar/']
    .includes(pg.path) || pg.path === '/index.html');
  const dist = new Map(start.map((pg) => [pg, 0]));
  const q = [...start];
  while (q.length) {
    const pg = q.shift();
    for (const l of internalLinks(site, pg)) {
      const t = map.get(pathKey(l.url));
      if (t && !dist.has(t)) { dist.set(t, dist.get(pg) + 1); q.push(t); }
    }
  }
  return dist;
}

export const clickDepth = (site) => {
  const dist = depths(site);
  return indexable(site).flatMap((pg) => {
    const d = dist.get(pg);
    if (d === undefined) return [msg(pg.url, 'no link path leads here '
      + 'from the home page')];
    return d > 2 ? [msg(pg.url, `${d} clicks from the home page, want `
      + 'at most 2')] : [];
  });
};

export const orphans = (site) => {
  const map = byKey(site);
  const inbound = new Map();
  const outbound = new Map();
  for (const pg of site.pages) {
    for (const l of internalLinks(site, pg)) {
      const t = map.get(pathKey(l.url));
      if (!t || t === pg || localeOf(t) !== localeOf(pg)) continue;
      inbound.set(t, (inbound.get(t) ?? 0) + 1);
      outbound.set(pg, (outbound.get(pg) ?? 0) + 1);
    }
  }
  const peers = (pg) => indexable(site).filter((x) =>
    localeOf(x) === localeOf(pg)).length;
  return indexable(site).flatMap((pg) => {
    const e = [];
    const home = /^\/(en|ar)?\/?$/.test(pg.path);
    if (!inbound.get(pg) && !home) e.push(msg(pg.url,
      'no other page links here'));
    if (!outbound.get(pg) && peers(pg) > 1) e.push(msg(pg.url,
      'links to no other page of its language'));
    return e;
  });
};

export const noLoginWall = (site) => indexable(site)
  .filter((pg) => pg.p.password
    || /\/(login|signin|sign-in|log-in|app)(\/|$)/.test(pg.path))
  .map((pg) => msg(pg.url, 'a login wall or app page is in the public '
    + 'index: educational pages must be readable without sign-in'));

const MIN_PAGES = 4;
export const publicContent = (site) => {
  const e = [];
  for (const loc of ['en', 'ar']) {
    const n = indexable(site).filter((pg) => localeOf(pg) === loc).length;
    if (n > 0 && n < MIN_PAGES) e.push(msg(`/${loc}/`, `${n} public page`
      + `${n === 1 ? '' : 's'}, want at least ${MIN_PAGES}: a thin `
      + 'landing page is not a public site'));
  }
  return e;
};
