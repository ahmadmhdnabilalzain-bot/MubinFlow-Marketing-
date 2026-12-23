// More gates of the SEO and GEO blacklist (LEDGER 4tc) that the main
// list in seo-geo-gates.mjs does not hold: Bing verification (14),
// keyword stuffing (29), thin pages (30), a brand hub page (32), FAQ on
// service pages (33) and a glossary (39). Same shape as the others: a
// gate takes the loaded site and returns [{ where, message }]. Planted
// faults are in tools/seo-geo-more.test.mjs.
import { indexable, msg } from './seo-geo-util.mjs';

const HOME = /^\/(?:(?:en|ar)\/)?(?:index\.html?)?$/;
const LEGAL = /privacy|terms|contact|thank|cookie|legal|404|login|sign-?in/i;

export const bingVerified = (site) => {
  if (site.config?.bingVerified || site.assets?.has('/BingSiteAuth.xml')) {
    return [];
  }
  const homes = site.pages.filter((pg) => HOME.test(pg.path)
    && !pg.p.redirect);
  const bare = homes.filter((pg) => !/name=["']msvalidate\.01["']/i
    .test(pg.html));
  return (homes.length ? bare : [{ url: site.origin }]).map((pg) => msg(
    pg.url, 'no Bing Webmaster verification (msvalidate.01 meta or '
    + 'BingSiteAuth.xml): ChatGPT Search leans on Bing\'s index'));
};

function topGram(text) {
  const t = text.toLowerCase().match(/[a-z\u0600-\u06ff']+/g) ?? [];
  const seen = new Map();
  for (const n of [2, 3]) {
    for (let i = 0; i + n <= t.length; i++) {
      const g = t.slice(i, i + n).join(' ');
      seen.set(g, (seen.get(g) ?? 0) + 1);
    }
  }
  const best = [...seen].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
  return { gram: best[0], n: best[1], share: best[1] * 2 / (t.length || 1) };
}

export const keywordStuffing = (site) => indexable(site).flatMap((pg) => {
  const { gram, n, share } = topGram(pg.p.text);
  return n >= 6 && share > 0.08 ? [msg(pg.url,
    `"${gram}" is repeated ${n} times (${Math.round(share * 100)} per `
    + 'cent of the words): write for the buyer, not the keyword')] : [];
});

export const thinPages = (site) => indexable(site)
  .filter((pg) => !HOME.test(pg.path) && !LEGAL.test(pg.path)
    && !pg.p.flow.some((f) => !/^h/.test(f.tag) && f.text.trim()))
  .map((pg) => msg(pg.url,
    'an empty page: a stub for a keyword variant is a doorway page'));

const PLACE = /Dubai|Abu Dhabi|Sharjah|Ajman|Ras Al Khaimah|دبي|أبوظبي|الشارقة/;
const FOUNDER = /founder|founded by|managing director|المؤسس|مؤسس/i;
const ENTITY = /\b(L\.?L\.?C\.?|FZ-?LLC|FZE|FZCO|Ltd|Limited)\b|ذ\.م\.م/;

export const brandHub = (site) => {
  const about = indexable(site)
    .filter((pg) => /\/about(\.html|\/)?$/.test(pg.path));
  if (!about.length) return [msg(site.origin, 'no About page: a '
    + 'fact-dense brand hub states the legal name, founders, home and '
    + 'positioning in plain sentences')];
  return about.flatMap((pg) => {
    // the name the page's own Organization data gives as its legal one
    const legal = site.config?.legalName ?? pg.p.ldAll?.find((n) =>
      n.legalName)?.legalName;
    const miss = [['legal name', legal
      ? pg.p.text.includes(legal) : ENTITY.test(pg.p.text)],
    ['headquarters', PLACE.test(pg.p.text)],
    ['founder', FOUNDER.test(pg.p.text)],
    ['plain facts in words', pg.p.words > 0]]
      .filter(([, ok]) => !ok).map(([k]) => k);
    return miss.length ? [msg(pg.url, `the About page lacks: ${
      miss.join(', ')}`)] : [];
  });
};

const SERVICE = /\/(services?|products?|solutions?)\/[^/]+\/?$/;
// the builder names its pages per order (/en/marketing.html), so a
// product page is also known by the markup it carries for itself
const PRODUCT = /^(Service|Product|SoftwareApplication)$/;
const offers = (pg) => SERVICE.test(pg.path) || (pg.p.ldAll ?? [])
  .some((n) => String(n['@id'] ?? '').endsWith(`${pg.path}#service`)
    && [n['@type']].flat().some((t) => PRODUCT.test(t)));
export const faqPresent = (site) => indexable(site)
  .filter(offers).filter((pg) => !pg.p.faq?.length)
  .map((pg) => msg(pg.url, 'a service or product page has no FAQ: Q and '
    + 'A pairs mirror the way people ask an AI'));

export const glossary = (site) => {
  const has = indexable(site).some((pg) => /glossary|definitions?/i
    .test(pg.path) || /<dl\b/i.test(pg.html) || pg.p.headings.some((h) =>
    /glossary|definitions?|what is|ما هو|ما هي/i.test(h.text)));
  return has || site.config?.noGlossary ? [] : [msg(site.origin,
    'no glossary or definition section for the terms the brand wants '
    + 'to own')];
};

export const MORE = [
  ['bing-verify', 14, 'Bing Webmaster verification is in place',
    bingVerified],
  ['keyword-stuffing', 29, 'no phrase repeated to game a ranking',
    keywordStuffing],
  ['thin-pages', 30, 'no 200-word stub pages', thinPages],
  ['brand-hub', 32, 'a fact-dense About page', brandHub],
  ['faq-present', 33, 'an FAQ on every service page', faqPresent],
  ['glossary', 39, 'a glossary or definitions section', glossary],
].map(([id, item, title, run]) => ({ id, item, title, run }));
