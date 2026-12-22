// More gates of the SEO and GEO blacklist (LEDGER 4tc): no opting out
// of snippets (15, ruling 7), stale statistics (40), the UAE footprint
// (42), no compliance claims (45, ruling 5), UAE currency only (70, UAE
// only 4fq), 301 redirects (88), a PDF with an HTML page (89), and Key
// Takeaways on articles (90).
import { indexable, isArticle, localeOf, msg, rx }
  from './seo-geo-util.mjs';
import { words } from './seo-geo-page.mjs';
import { redirectRules } from './seo-geo-site.mjs';

const OPT_OUT = rx(['nosnippet', 'max-snippet:\\s*0', 'noai', 'noimageai']);
export const snippetsOpen = (site) => (site.config.allowNosnippet ? []
  : site.pages.flatMap((pg) => {
    const bad = OPT_OUT.test(pg.p.robots)
      || /data-nosnippet/i.test(pg.html);
    return bad ? [msg(pg.url, 'the page opts out of snippets or AI '
      + 'features (nosnippet, max-snippet:0, noai) and the client did '
      + 'not ask for it')] : [];
  }));

const YR = '\\b(2022|2023)\\b';
const NEAR = '(\\d+\\s?%|per ?cent|survey|study|report|according)';
const STAT = rx([`${YR}[^.]{0,60}${NEAR}`, `${NEAR}[^.]{0,60}${YR}`]);
export const staleStats = (site) => indexable(site)
  .filter((pg) => STAT.test(pg.p.text)).map((pg) => msg(pg.url,
    'a statistic dated 2022 or 2023 sits on the page: refresh it or '
    + 'date it as history'));

const UAE_WORDS = { en: /\bUAE\b|United Arab Emirates/,
  ar: /الإمارات/ };
export const footprint = (site) => indexable(site)
  .filter((pg) => /^\/(en|ar)\/$/.test(pg.path)).filter((pg) =>
    !UAE_WORDS[localeOf(pg)].test(pg.p.text)).map((pg) => msg(pg.url,
    'the home page does not name the UAE as the service footprint'));

// a denial governs the very word it precedes; "why not" denies nothing
const DENIED = '(?<!(?<!\\bwhy )\\bnot (?:a |an )?)';
// the denial is a whole word: "فعلا" ends like one and denies nothing
const DENIED_AR = '(?<!(?<![\\u0621-\\u065F])[وف]?(?:لا|ليس|ليست|غير) )';
export const CLAIM = rx(['\\bISO ?\\d{4,5}\\b', '\\bSOC ?2\\b',
  '\\bPCI[- ]?DSS\\b', '\\bHIPAA\\b', 'GDPR[- ]compliant',
  `${DENIED}\\bcertified\\b`, `${DENIED}\\bcertification\\b`,
  '\\baccredited\\b', 'regulator[- ]approved',
  `${DENIED_AR}(?:شهادة (?:اعتماد|من)|على شهادة)`,
  `${DENIED_AR}معتمد(?:ون|ين|ة)? (?:من|لدى)`,
  '\\bfully compliant\\b', 'guaranteed (top )?(rank|result)']);
export const noClaims = (site) => indexable(site)
  .filter((pg) => CLAIM.test(pg.p.text)).map((pg) => msg(pg.url,
    `a compliance, certification or guarantee claim: "${
      CLAIM.exec(pg.p.text)[0]}" (only verified facts, ruling 5)`));

const FOREIGN = rx(['\\b(USD|SAR|KWD|QAR|BHD|OMR|EUR|GBP|EGP)\\b',
  '[$\\u20AC\\u00A3]\\s?\\d']);
export const uaeCurrency = (site) => (site.config.allowCurrency ? []
  : indexable(site).filter((pg) => FOREIGN.test(pg.p.text)).map((pg) =>
    msg(pg.url, `a currency other than AED: "${FOREIGN.exec(pg.p.text)[0]}"`
      + ' (UAE only)')));

export const redirects301 = (site) => redirectRules(site.files.redirects)
  .filter((r) => r.code !== 301 && r.code !== 308 && r.code < 400)
  .map((r) => msg('_redirects', `${r.from} -> ${r.to} is a ${r.code}: `
    + 'moved or retired addresses need a clean 301'));

export const pdfSummary = (site) => indexable(site).flatMap((pg) => {
  const pdfs = pg.p.links.filter((l) => /\.pdf(\?|$)/i.test(l.href ?? ''));
  const links = new Set(pdfs.map((l) => (l.text ?? '').trim()));
  const summed = pg.p.flow.some((f) => f.tag === 'p' && words(f.text)
    && !links.has(f.text.trim()));
  return pdfs.length && !summed ? [msg(pg.url,
    'a PDF is linked from a page with no crawlable HTML summary')] : [];
});

const TAKE = rx(['key takeaways', 'takeaways', 'الخلاصة', 'أبرز النقاط',
  'النقاط الرئيسية']);
export const keyTakeaways = (site) => indexable(site)
  .filter(isArticle).flatMap((pg) => {
    const first = pg.p.headings.find((h) => h.level === 2);
    const at = pg.html.search(/<h2\b/i);
    const near = at < 0 ? '' : pg.html.slice(at, at + 1400);
    return first && TAKE.test(first.text) && /<(ul|ol)\b/i.test(near) ? []
      : [msg(pg.url, 'a long-form article does not open with a Key '
        + 'Takeaways heading and bullet list')];
  });
