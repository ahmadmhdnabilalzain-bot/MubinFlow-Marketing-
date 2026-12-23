// Structured-data gates of the SEO and GEO blacklist (LEDGER 4tc),
// items 46 to 50, 52 to 54: valid JSON-LD on every page, a complete
// Organization, FAQPage and offers, @id links that resolve, the right
// Article type and Person nodes with sameAs.
import { indexable, isArticle, msg } from './seo-geo-util.mjs';

export const T = (n) => [].concat(n['@type'] ?? []);
export const isType = (n, ...t) => T(n).some((x) => t.includes(x));
const abs = (v) => typeof v === 'string' && /^https?:\/\/\S+/.test(v);
const list = (v) => (v === undefined || v === null ? [] : [].concat(v));
export const allNodes = (site) => site.pages.flatMap((pg) =>
  pg.p.ldAll.filter((n) => !n.invalid).map((n) => ({ pg, n })));

export const jsonldValid = (site) => indexable(site).flatMap((pg) => {
  const e = [];
  if (pg.p.ldAll.length === 0) e.push(msg(pg.url, 'no JSON-LD'));
  for (const n of pg.p.ldAll) {
    if (n.invalid) e.push(msg(pg.url, 'JSON-LD does not parse'));
    else if (!/schema\.org/.test(String(n['@context'] ?? ''))) {
      e.push(msg(pg.url, 'JSON-LD node has no schema.org @context'));
    } else if (T(n).length === 0) e.push(msg(pg.url,
      'JSON-LD node has no @type'));
  }
  return e;
});

const ORG_NEED = ['name', 'url', 'logo', 'foundingDate', 'founder',
  'areaServed', 'contactPoint', 'sameAs'];
export const orgComplete = (site) => {
  const orgs = allNodes(site).filter(({ n }) => isType(n, 'Organization'));
  if (orgs.length === 0) return [msg('site', 'no Organization JSON-LD')];
  return orgs.flatMap(({ pg, n }) => {
    const e = ORG_NEED.filter((k) => list(n[k]).length === 0).map((k) =>
      msg(pg.url, `Organization lacks ${k}`));
    if (list(n.sameAs).length && !list(n.sameAs).every(abs)) e.push(msg(
      pg.url, 'Organization sameAs holds an address that is not absolute'));
    return e;
  });
};

export const faqSchema = (site) => indexable(site)
  .filter((pg) => pg.p.faq.length > 0).flatMap((pg) => {
    const f = pg.p.ldAll.find((n) => isType(n, 'FAQPage'));
    if (!f) return [msg(pg.url, 'a Q and A section with no FAQPage '
      + 'JSON-LD')];
    return list(f.mainEntity).length === pg.p.faq.length ? []
      : [msg(pg.url, `FAQPage lists ${list(f.mainEntity).length} `
        + `questions, the page shows ${pg.p.faq.length}`)];
  });

const OFFERED = ['Service', 'Product', 'SoftwareApplication'];
const COIN = '(?:AED|درهم|د\\.إ)';
const SUM = `(?:${COIN}\\s?\\d[\\d,.]*|\\d[\\d,.]*\\s?${COIN})`;
// an amount the page asks for, not one it only speaks of
const ASKED = new RegExp([
  `(?:\\bfrom|\\bprice[sd]?\\b[^.\\d]{0,20}|\\bfor only|السعر|بسعر|ابتداءً? من)`
    + `\\s*:?\\s*${SUM}`,
  `${SUM}\\s*(?:a|per|each|/)\\s*(?:month|year|user|seat)`,
  `${SUM}\\s*(?:monthly|yearly|شهري|سنوي|في الشهر|في السنة)`,
].join('|'), 'i');

/** An offer is owed only on a page that asks a price: elsewhere none is
 * written and none is invented. */
export const offerSchema = (site) => {
  const hits = allNodes(site).filter(({ n }) => isType(n, ...OFFERED));
  if (hits.length === 0) return [msg('site', 'no Service, Product or '
    + 'SoftwareApplication JSON-LD')];
  return hits.flatMap(({ pg, n }) => {
    const e = [];
    if (!n.description) e.push(msg(pg.url, `${T(n)[0]} has no description`));
    const o = list(n.offers);
    if (o.length === 0 && ASKED.test(pg.p.text ?? '')) e.push(msg(pg.url,
      `${T(n)[0]} has no offers, and the page shows a price`));
    for (const x of o) {
      if (!/^[A-Z]{3}$/.test(x.priceCurrency ?? '')) e.push(msg(pg.url,
        'an offer has no priceCurrency'));
      if (!x.price && !x.priceSpecification && !x.description) e.push(msg(
        pg.url, 'an offer names neither a price nor its pricing model'));
    }
    return e;
  });
};

const REFS = ['publisher', 'author', 'provider', 'founder', 'isPartOf',
  'about', 'brand', 'manufacturer', 'mainEntityOfPage', 'itemReviewed'];
const idOf = (pg, v) => { try { return new URL(v, pg.url).href; } catch {
  return v; } };

export const idLinks = (site) => {
  const defined = new Set(allNodes(site).filter(({ n }) => n['@id'])
    .map(({ pg, n }) => idOf(pg, n['@id'])));
  const e = [];
  for (const { pg, n } of allNodes(site)) {
    if (isType(n, 'Organization', 'WebSite', 'Person', 'Service', 'Product',
      'SoftwareApplication', 'Article', 'BlogPosting', 'TechArticle')
      && !n['@id']) e.push(msg(pg.url, `${T(n)[0]} has no @id`));
    for (const k of REFS) {
      for (const v of list(n[k])) {
        if (v && typeof v === 'object' && Object.keys(v).length === 1
          && v['@id'] && !defined.has(idOf(pg, v['@id']))) {
          e.push(msg(pg.url, `${k} points to ${v['@id']}, which no `
            + 'node defines'));
        }
      }
    }
    if (isType(n, 'Article', 'BlogPosting', 'TechArticle')
      && !n.publisher) e.push(msg(pg.url, 'Article has no publisher link'));
    if (isType(n, ...OFFERED) && !(n.provider || n.brand || n.manufacturer
      || n.publisher)) e.push(msg(pg.url, `${T(n)[0]} is not linked to `
      + 'its provider'));
  }
  return e;
};

export const articleType = (site) => indexable(site)
  .filter(isArticle).filter((pg) => !pg.p.ldAll.some((n) =>
    isType(n, 'Article', 'BlogPosting', 'TechArticle', 'NewsArticle')))
  .map((pg) => msg(pg.url, 'an article page carries no Article, '
    + 'BlogPosting or TechArticle type'));

export const personSchema = (site) => {
  const e = [];
  for (const { pg, n } of allNodes(site)) {
    const people = [isType(n, 'Person') ? n : null,
      ...list(n.founder), ...list(n.author)]
      .filter((x) => x && typeof x === 'object' && !(Object.keys(x)
        .length === 1 && x['@id']));
    for (const p of people) {
      if (!p.name) e.push(msg(pg.url, 'a Person has no name'));
      else if (!list(p.sameAs).some(abs)) e.push(msg(pg.url,
        `Person ${p.name} has no sameAs profile link`));
    }
  }
  return e;
};
