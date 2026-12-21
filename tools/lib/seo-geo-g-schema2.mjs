// Structured-data gates, part 2 (LEDGER 4tc), items 51, 55 to 58, 60:
// markup that matches the visible page, one name and phone everywhere,
// breadcrumbs on nested pages, inLanguage, no invented ratings, and
// the OpenGraph and Twitter tags.
import { indexable, localeOf, msg, pathKey } from './seo-geo-util.mjs';
import { T, isType, allNodes } from './seo-geo-g-schema.mjs';

const norm = (s) => String(s).toLowerCase().normalize('NFKD')
  .replace(/[\u064B-\u065F\u0640]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();
const toks = (s) => norm(s).split(' ').filter((w) => w.length > 2);
function shown(pg, s) {
  const hay = norm(`${pg.p.text} ${pg.p.imgs.map((i) => i.alt ?? '')
    .join(' ')} ${pg.p.title}`);
  if (hay.includes(norm(s))) return true;
  const t = toks(s);
  const hs = new Set(toks(hay));
  return t.length > 3 && t.filter((w) => hs.has(w)).length / t.length >= 0.8;
}
const list = (v) => (v === undefined || v === null ? [] : [].concat(v));

function claims(n) {
  const out = [];
  for (const k of ['name', 'headline', 'description']) {
    if (typeof n[k] === 'string') out.push(n[k]);
  }
  for (const q of list(n.mainEntity)) {
    out.push(q.name, q.acceptedAnswer?.text);
  }
  return out.filter(Boolean).map((s) => s.replace(/<[^>]+>/g, ' '));
}

export const ldVisible = (site) => allNodes(site).flatMap(({ pg, n }) =>
  (isType(n, 'BreadcrumbList', 'ListItem') ? [] : claims(n))
    .filter((s) => !shown(pg, s)).map((s) => msg(pg.url, `JSON-LD says `
      + `"${s.slice(0, 50)}" but the page does not show it`)));

const digits = (s) => String(s).replace(/\D/g, '');
export const nap = (site) => {
  const orgs = allNodes(site).filter(({ n }) => isType(n, 'Organization',
    'LocalBusiness'));
  const e = [];
  const phones = new Set();
  for (const { pg, n } of orgs) {
    for (const c of list(n.contactPoint)) {
      if (!c.telephone) continue;
      phones.add(digits(c.telephone));
      if (!digits(pg.p.text).includes(digits(c.telephone))) e.push(msg(
        pg.url, `phone ${c.telephone} is in the markup but not on the page`));
    }
  }
  if (phones.size > 1) e.push(msg('site', 'the markup gives more than '
    + 'one phone number'));
  return e;
};

const rootless = (pg) => pg.path.replace(/^\/(en|ar)\/?/, '')
  .replace(/index\.html?$/, '').split('/').filter(Boolean);
export const breadcrumbs = (site) => indexable(site)
  .filter((pg) => localeOf(pg) && rootless(pg).length >= 1)
  .flatMap((pg) => {
    const b = pg.p.ldAll.find((n) => isType(n, 'BreadcrumbList'));
    if (!b) return [msg(pg.url, 'a nested page has no BreadcrumbList')];
    const items = list(b.itemListElement);
    const e = [];
    items.forEach((it, i) => {
      if (+it.position !== i + 1) e.push(msg(pg.url,
        'breadcrumb positions are not 1, 2, 3...'));
      if (!(it.name ?? it.item?.name)) e.push(msg(pg.url,
        'a breadcrumb has no name'));
    });
    const last = items.at(-1);
    const u = typeof last?.item === 'string' ? last.item : last?.item?.['@id'];
    if (u && pathKey(u) !== pathKey(pg.url)) e.push(msg(pg.url,
      'the last breadcrumb is not this page'));
    return e;
  });

const PAGE_TYPES = ['WebPage', 'AboutPage', 'ContactPage', 'CollectionPage',
  'Article', 'BlogPosting', 'TechArticle', 'FAQPage', 'HowTo', 'Service'];
export const inLanguage = (site) => indexable(site).flatMap((pg) => {
  const lang = (pg.p.lang || '').slice(0, 2);
  const e = [];
  const main = pg.p.ldAll.filter((n) => isType(n, ...PAGE_TYPES));
  if (main.length === 0) e.push(msg(pg.url, 'no page-level JSON-LD node '
    + `(${PAGE_TYPES.slice(0, 3).join(', ')}...)`));
  for (const n of main) {
    const v = list(n.inLanguage).map((x) => String(x.name ?? x)
      .slice(0, 2).toLowerCase());
    if (v.length === 0) e.push(msg(pg.url, `${T(n)[0]} has no inLanguage`));
    else if (!v.includes(lang)) e.push(msg(pg.url, `${T(n)[0]} says `
      + `inLanguage ${v.join()} on a ${lang} page`));
  }
  return e;
});

export const ratings = (site) => allNodes(site)
  .filter(({ n }) => n.aggregateRating || n.review).flatMap(({ pg, n }) => {
    const r = n.aggregateRating;
    const blocks = (pg.html.match(REVIEW) ?? []).length;
    const e = [];
    if (blocks === 0) e.push(msg(pg.url, 'rating or review markup with '
      + 'no review shown on the page'));
    if (r && !pg.p.text.includes(String(r.reviewCount ?? '\u0000'))) {
      e.push(msg(pg.url, 'AggregateRating count is not shown on the page'));
    }
    return e;
  });

const REVIEW = new RegExp(['<blockquote\\b', 'itemprop=["\']review',
  'class=["\'][^"\']*review'].join('|'), 'gi');
export const SOCIAL = ['og:title', 'og:description', 'og:image', 'og:url',
  'twitter:card'];
export const socialTags = (site) => indexable(site).flatMap((pg) => {
  const e = SOCIAL.filter((k) => !pg.p.meta[k]).map((k) => msg(pg.url,
    `no ${k} tag`));
  const img = pg.p.meta['og:image'];
  if (img) {
    try {
      const u = new URL(img, pg.url);
      if (u.origin !== site.origin || site.statuses[u.href] === 200) return e;
      e.push(msg(pg.url, `og:image ${img} does not answer 200`));
    } catch { e.push(msg(pg.url, 'og:image is not an address')); }
  }
  return e;
});
