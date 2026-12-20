// Helpers the SEO and GEO gates share (LEDGER 4tc).
export const LOCALES = ['en', 'ar'];

export const isNoindex = (pg) => /\bnoindex\b/.test(pg.p.robots)
  || /\bnoindex\b/i.test(pg.headers?.['x-robots-tag'] ?? '');
/** Pages a search engine may index: not a redirect stub, not noindex. */
export const indexable = (site) => site.pages.filter((pg) =>
  !pg.p.redirect && !isNoindex(pg));
export const localeOf = (pg) => /^\/(en|ar)(\/|$)/.exec(pg.path)?.[1]
  ?? null;
export const pathKey = (u) => {
  try {
    const x = new URL(u);
    return x.origin + x.pathname.replace(/index\.html?$/i, '')
      .replace(/\/$/, '');
  } catch { return u; }
};
export const byKey = (site) => new Map(site.pages.map((pg) =>
  [pathKey(pg.url), pg]));
export const rx = (parts, flags = 'i') => new RegExp(parts.join('|'),
  flags);
export const PREVIEW = rx(['(^|\\.)(staging|stage|preview|dev|uat)\\.',
  '\\.vercel\\.app$', '\\.netlify\\.app$', '\\.pages\\.dev$',
  'localhost']);
export const isPreview = (site) => site.config?.preview
  ?? PREVIEW.test(new URL(site.origin).host);
export const statusOf = (site, url) => site.statuses[url];
export const AR = /[\u0600-\u06FF]/g;
export const LATIN = /[A-Za-z]/g;
export const count = (s, re) => (s.match(re) ?? []).length;
/** Internal link targets of a page, hash removed, as absolute URLs. */
export function internalLinks(site, pg) {
  const out = [];
  for (const l of pg.p.links) {
    if (!l.href || /^(mailto:|tel:|javascript:|#)/i.test(l.href)) continue;
    try {
      const u = new URL(l.href, pg.url);
      if (u.origin === site.origin) out.push({ ...l,
        url: u.origin + u.pathname + u.search });
    } catch { /* not an address */ }
  }
  return out;
}
const ARTICLE_LD = /Article|BlogPosting|NewsArticle/;
const ARTICLE_PATH = /\/(blog|guides?|articles?|insights|news|resources)\//;
/** An article page: typed so by OpenGraph or markup, or one <article>
 * under a blog, guide or news path (a card list is not an article). */
export const isArticle = (pg) => /article/.test(pg.p.meta['og:type'] ?? '')
  || pg.p.ldAll.some((n) => ARTICLE_LD.test([].concat(n['@type'] ?? [])
    .join())) || (ARTICLE_PATH.test(pg.path)
    && (pg.html.match(/<article\b/gi) ?? []).length === 1);
export const msg = (where, message) => ({ where, message });
