// Bilingual gates of the SEO and GEO blacklist (LEDGER 4tc, UAE only
// 4fq), items 61 to 64, 66, 68, 69: /en/ and /ar/ addresses, hreflang
// both ways with x-default on live canonical addresses, lang and dir,
// and Arabic metadata and copy on Arabic pages.
import { AR, LATIN, byKey, count, indexable, isNoindex, localeOf, msg,
  pathKey } from './seo-geo-util.mjs';
import { allNodes, isType } from './seo-geo-g-schema.mjs';

const NAMED = ['Organization', 'LocalBusiness', 'Person', 'WebSite',
  'Service', 'Product', 'SoftwareApplication', 'Brand'];

export const localePaths = (site) => site.pages.flatMap((pg) => {
  const loc = localeOf(pg);
  if (!loc) {
    return pg.p.redirect || pg.path === '/' ? [] : [msg(pg.url,
      'a page outside /en/ and /ar/: each language needs its own address')];
  }
  const e = [];
  const lang = (pg.p.lang || '').slice(0, 2);
  if (lang !== loc) e.push(msg(pg.url, `an /${loc}/ address serves `
    + `lang="${pg.p.lang}"`));
  return e;
});

export const hreflangPairs = (site) => {
  const map = byKey(site);
  return indexable(site).filter((pg) => localeOf(pg)).flatMap((pg) => {
    const alts = pg.p.alternates;
    const e = ['en', 'ar', 'x-default'].filter((l) => !alts.some(
      (a) => a.lang === l)).map((l) => msg(pg.url, `hreflang lacks ${l}`));
    if (!alts.some((a) => pathKey(a.href) === pathKey(pg.url))) e.push(
      msg(pg.url, 'hreflang does not list the page itself'));
    for (const a of alts) {
      const back = map.get(pathKey(a.href));
      if (back && !back.p.alternates.some((b) => pathKey(b.href)
        === pathKey(pg.url))) e.push(msg(a.href,
        `no return hreflang to ${pg.url}`));
    }
    return e;
  });
};

export const hreflangTargets = (site) => {
  const map = byKey(site);
  return indexable(site).flatMap((pg) => pg.p.alternates.flatMap((a) => {
    const t = map.get(pathKey(a.href));
    const st = site.statuses[a.href];
    if (!t) return [msg(pg.url, `hreflang ${a.lang} -> ${a.href} is not `
      + 'a live page of the site')];
    const e = [];
    if (st !== undefined && st !== 200) e.push(msg(pg.url,
      `hreflang ${a.href} answers ${st}`));
    if (t.p.redirect) e.push(msg(pg.url, `hreflang ${a.href} redirects`));
    if (isNoindex(t)) e.push(msg(pg.url, `hreflang ${a.href} is noindex`));
    if (pathKey(t.p.canonicals[0] ?? '') !== pathKey(a.href)) e.push(msg(
      pg.url, `hreflang ${a.href} is not its own canonical`));
    return e;
  }));
};

export const langDir = (site) => indexable(site)
  .filter((pg) => localeOf(pg) === 'ar').flatMap((pg) => {
    const e = [];
    if (!/^ar\b/i.test(pg.p.lang)) e.push(msg(pg.url,
      'the html tag lacks lang="ar"'));
    if (pg.p.dir !== 'rtl') e.push(msg(pg.url, 'the html tag lacks '
      + 'dir="rtl"'));
    return e;
  });

const OK_LATIN = new Set(['aed', 'seo', 'geo', 'aeo', 'aio', 'sxo', 'ai',
  'uae', 'faq', 'kpi', 'roi', 'api', 'pdf', 'qr', 'vat', 'sms', 'crm']);
function brandTokens(site) {
  const t = new Set(OK_LATIN);
  for (const b of site.config.brand ?? []) {
    b.toLowerCase().split(/\W+/).forEach((w) => w && t.add(w));
  }
  for (const { n } of allNodes(site)) {
    if (!isType(n, ...NAMED)) continue;
    for (const k of ['name', 'legalName', 'alternateName']) {
      if (typeof n[k] === 'string') n[k].toLowerCase().split(/[^a-z]+/)
        .forEach((w) => w && t.add(w));
    }
  }
  return t;
}
/** The maker the signed footer credits: that exact string is a name. */
const MAKER = /MubinFlow is made by ([^.!?"]+?), Dubai,/;
const makersOf = (site) => indexable(site)
  .map((pg) => MAKER.exec(pg.p.text)?.[1]).filter(Boolean);
const without = (text, names) =>
  names.reduce((t, n) => t.split(n).join(' '), text);
const strip = (s, ok) => s.replace(/[A-Za-z]+/g, (w) =>
  (ok.has(w.toLowerCase()) ? ' ' : w));
/** True when the text is Arabic, apart from names the brand keeps. */
export const arabicEnough = (s, ok) => {
  const r = strip(s, ok);
  return count(r, LATIN) <= count(r, AR);
};

// "MubinFlow - <Product>" stays in Latin (4sv): beside Arabic words it is
// a name, on its own it is not Arabic text
const PRODUCT = /MubinFlow - [A-Z][a-z]+(?: [A-Z][a-z]+){0,2}/g;
const arabicField = (v, ok) => {
  if (arabicEnough(v, ok)) return true;
  const rest = v.replace(PRODUCT, ' ');
  return count(rest, AR) > 0 && arabicEnough(rest, ok);
};

export const arabicMetadata = (site) => {
  const ok = brandTokens(site);
  const makers = makersOf(site);
  return indexable(site).filter((pg) => localeOf(pg) === 'ar')
    .flatMap((pg) => {
      const fields = [['title', pg.p.title],
        ['meta description', pg.p.description],
        ['og:title', pg.p.meta['og:title']],
        ['og:description', pg.p.meta['og:description']],
        ...pg.p.imgs.filter((i) => i.alt).map((i) => ['alt', i.alt]),
        ...pg.p.ldAll.filter((n) => typeof n.description === 'string')
          .map((n) => ['JSON-LD description', n.description])];
      return fields.filter(([, v]) => v
        && !arabicField(without(v, makers), ok)).map(
        ([k, v]) => msg(pg.url, `${k} is not Arabic: "${v.slice(0, 40)}"`));
    });
};

export const mixedCopy = (site) => {
  const ok = brandTokens(site);
  const makers = makersOf(site);
  return indexable(site).flatMap((pg) => {
    const loc = localeOf(pg);
    return pg.p.flow.filter((f) => f.tag === 'p').flatMap((f) => {
      const ar = count(f.text, AR);
      const own = without(f.text, makers);
      // a product name is not a language mixed into an Arabic line
      const said = loc === 'ar' && ar > 0 ? own.replace(PRODUCT, ' ') : own;
      const lat = count(strip(said, ok), LATIN);
      // a line held in English (4wa) says so: one script, not a mix
      const held = f.lang === 'en' && ar === 0;
      const mixed = loc === 'ar' ? !held && lat > 0.2 * (ar + lat)
        : loc === 'en' && ar > 0;
      return mixed ? [msg(pg.url, `a ${loc} paragraph mixes both scripts: `
        + `"${f.text.slice(0, 40)}"`)] : [];
    });
  });
};
