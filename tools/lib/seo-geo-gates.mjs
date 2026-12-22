// The SEO and GEO blacklist as code (LEDGER 4tc): one gate per
// machine-checkable item of the owner's list, over a built site folder
// or a live address. Standard: docs/standards/seo-geo-bans.md. Every
// gate has a planted fault in tools/seo-geo-gates.test.mjs. A gate
// returns [{ where, message }]; an empty list is a pass. Reads only.
import * as tech from './seo-geo-g-tech.mjs';
import * as reach from './seo-geo-g-reach.mjs';
import * as content from './seo-geo-g-content.mjs';
import * as schema from './seo-geo-g-schema.mjs';
import * as schema2 from './seo-geo-g-schema2.mjs';
import * as intl from './seo-geo-g-intl.mjs';
import * as links from './seo-geo-g-links.mjs';
import * as extra from './seo-geo-g-extra.mjs';
import { MORE } from './seo-geo-g-more.mjs';
import { loadDir, NO_ADDRESS } from './seo-geo-site.mjs';
import { loadUrl } from './seo-geo-url.mjs';

const g = (id, items, title, run) => ({ id, items, title, run });
export const GATES = [
  g('robots-bots', [1], 'named AI and search bots are not blocked',
    tech.robotsBots),
  g('robots-assets', [8], 'CSS and JS are not blocked', tech.robotsAssets),
  g('served-html', [2, 3], 'content is in the served HTML',
    tech.servedHtml),
  g('core-in-dom', [3], 'no empty tabs or lazy panels', tech.coreInDom),
  g('top-of-dom', [97], 'nothing noisy ahead of the h1', tech.topOfDom),
  g('llms-present', [4], 'llms.txt and llms-full.txt exist',
    reach.llmsPresent),
  g('llms-curated', [5], 'llms.txt holds core pages only',
    reach.llmsCurated),
  g('llms-dated', [6], 'llms files carry a recent date', reach.llmsDated),
  g('canonical-self', [7], 'one self canonical per page',
    tech.canonicalSelf),
  g('canonical-lang', [64], 'each language is self-canonical',
    tech.canonicalPerLang),
  g('preview-noindex', [10], 'previews carry noindex',
    tech.previewNoindex),
  g('hash-routes', [11], 'no hash routes', tech.hashRoutes),
  g('click-depth', [12], 'every page within 2 clicks', reach.clickDepth),
  g('sitemap-clean', [13], 'sitemap lists only 200 indexable pages',
    tech.sitemapClean),
  g('no-login-wall', [16], 'public pages need no sign-in',
    reach.noLoginWall),
  g('slugs', [17], 'readable slugs', reach.slugs),
  g('crawl-traps', [18], 'no parameter crawl traps', reach.crawlTraps),
  g('real-404', [19], 'a missing page answers 404', tech.realNotFound),
  g('bluf', [21], 'a 40 to 60 word answer under every H1 and H2',
    content.bluf),
  g('chunking', [23], 'no walls of text', content.chunking),
  g('html-tables', [28], 'tables are HTML', content.htmlTables),
  g('faq-short', [34], 'FAQ answers under 80 words', content.faqShort),
  g('article-dates', [35], 'dates and authors on articles',
    content.articleDates),
  g('duplicate-copy', [38], 'no copied paragraphs',
    content.duplicateCopy),
  g('pagination', [44], 'no guide split over pages', reach.pagination),
  g('jsonld-valid', [46, 52], 'valid JSON-LD on every page',
    schema.jsonldValid),
  g('org-complete', [47], 'complete Organization', schema.orgComplete),
  g('faq-schema', [48], 'FAQPage where Q and A show', schema.faqSchema),
  g('offer-schema', [49], 'offers with currency and description',
    schema.offerSchema),
  g('ld-linked', [50], 'schema nodes linked by @id', schema.idLinks),
  g('ld-visible', [51, 59], 'markup matches the visible page',
    schema2.ldVisible),
  g('article-type', [53], 'Article type on articles', schema.articleType),
  g('person-schema', [54], 'Person with sameAs', schema.personSchema),
  g('nap', [55], 'one phone, shown on the page', schema2.nap),
  g('breadcrumbs', [56], 'BreadcrumbList on nested pages',
    schema2.breadcrumbs),
  g('in-language', [57], 'inLanguage on page markup', schema2.inLanguage),
  g('ratings-visible', [58], 'no invented ratings', schema2.ratings),
  g('social-tags', [60], 'OpenGraph and Twitter tags', schema2.socialTags),
  g('locale-paths', [61], '/en/ and /ar/ addresses', intl.localePaths),
  g('hreflang-pairs', [62], 'hreflang both ways with x-default',
    intl.hreflangPairs),
  g('hreflang-targets', [63], 'hreflang to live canonical pages',
    intl.hreflangTargets),
  g('lang-dir', [66], 'lang="ar" dir="rtl"', intl.langDir),
  g('arabic-metadata', [68], 'Arabic metadata on /ar/',
    intl.arabicMetadata),
  g('mixed-copy', [69], 'one script per paragraph', intl.mixedCopy),
  g('image-names', [76], 'descriptive image file names',
    links.imageNames),
  g('image-alt', [77], 'clear alt text', links.imageAlt),
  g('anchors', [83], 'descriptive link text', links.anchors),
  g('orphans', [84], 'no orphan pages', reach.orphans),
  g('unique-meta', [86], 'unique titles and descriptions',
    links.uniqueMeta),
  g('meta-lengths', [87], 'titles to 60, descriptions to 155',
    links.metaLengths),
  g('broken-links', [98], 'no broken links', links.brokenLinks),
  g('snippets-open', [15], 'no opt-out of snippets or AI features',
    extra.snippetsOpen),
  g('stale-stats', [40], 'no 2022 or 2023 statistics left standing',
    extra.staleStats),
  g('footprint', [42], 'the UAE footprint is stated', extra.footprint),
  g('no-claims', [45], 'no compliance or certification claims',
    extra.noClaims),
  g('uae-currency', [70], 'AED only, no other currency',
    extra.uaeCurrency),
  g('redirects-301', [88], 'moved addresses use 301', extra.redirects301),
  g('pdf-summary', [89], 'a PDF comes with an HTML page',
    extra.pdfSummary),
  g('key-takeaways', [90], 'Key Takeaways open each article',
    extra.keyTakeaways),
  g('public-content', [99], 'more than a thin landing page',
    reach.publicContent),
  // LEDGER 4tc 14, 29, 30, 32, 33, 39 (tools/lib/seo-geo-g-more.mjs)
  ...MORE.map((m) => g(m.id, [m.item], m.title, m.run)),
];

/** WL-17: some gates ask a whole site of the pages built so far: an
 * About page, a glossary, the Bing check, and the facts that fill the
 * Organization, the offers and the llms files (they come from the
 * site's other pages). A one-page build passes the page level only; the
 * site level runs at site delivery, when every page is built. */
export const SITE_LEVEL = ['brand-hub', 'glossary', 'bing-verify',
  'org-complete', 'offer-schema', 'llms-present'];
export const gatesAt = (level = 'site') => level === 'page'
  ? GATES.filter((x) => !SITE_LEVEL.includes(x.id)) : GATES;

/** The gates that need the site's absolute address (its origin): they
 * read the root files the technical layer writes from the origin
 * (robots, sitemap, llms, the 404 page) or the absolute links it puts in
 * the head (canonical, hreflang, OpenGraph, schema). A build whose
 * client has no domain yet runs the page level without them; they run
 * at handover, once the client names the domain and the layer has been
 * written through the same technical layer (tools/lib/site-handover). */
export const ORIGIN_GATES = ['robots-bots', 'robots-assets', 'canonical-self',
  'canonical-lang', 'sitemap-clean', 'real-404', 'jsonld-valid',
  'in-language', 'social-tags', 'hreflang-pairs', 'hreflang-targets',
  'ld-linked', 'ld-visible', 'llms-curated', 'llms-dated', 'breadcrumbs'];

/** Every item number a gate covers. */
export const COVERED = [...new Set(GATES.flatMap((x) => x.items)
  .concat([9]))].sort((a, b) => a - b);

const NO_ORIGIN = (where) => ({ ok: false, gates: 0, gaps: [],
  problems: [{ gate: 'load', items: [], where, message: 'no origin: pass '
    + '--origin or give the pages a canonical link' }] });

/** Runs the gates over a built folder, without any waiting. `opts.level`
 * 'page' runs the page-level gates (a one-page build); 'site' (the
 * default) runs all, at site delivery. */
export function checkSeoGeoDir(dir, opts = {}) {
  const config = { ...(opts.config ?? {}) };
  const site = loadDir(dir, { ...opts, config });
  if (!site.origin) return NO_ORIGIN(dir);
  // a page-level read of a build with no address yet: the gates that
  // need the origin wait for the handover (they are named in the gaps)
  const skip = opts.level === 'page' && site.origin === NO_ADDRESS
    ? ORIGIN_GATES : [];
  return runGates(site, opts.lighthouse ?? config.lighthouse, opts.level,
    skip);
}

/** Runs every gate. `source`: a folder path or an http(s) address.
 * `opts`: { origin, config, lighthouse, fetchFn, limit }. */
export async function checkSeoGeo(source, opts = {}) {
  if (!/^https?:\/\//.test(source)) return checkSeoGeoDir(source, opts);
  const config = { ...(opts.config ?? {}) };
  const site = await loadUrl(source, { ...opts, config });
  return runGates(site, opts.lighthouse ?? config.lighthouse, opts.level);
}

/** The deploy step's pre-launch check (item "seo-geo"): pass only when
 * no gate fails; the evidence names the count and the first faults. */
export function seoGeoPreLaunch(dir, opts = {}) {
  const r = checkSeoGeoDir(dir, opts);
  const first = r.problems.slice(0, 3).map((p) => `${p.gate}: ${p.message}`);
  return { pass: r.ok, evidence: r.ok
    ? `${r.gates} SEO and GEO gates passed, ${r.gaps.length} named gaps`
    : `${r.problems.length} SEO and GEO problems; ${first.join('; ')}`,
  report: r };
}

export function runGates(site, lighthouse, level = 'site', skip = []) {
  const problems = [];
  const run = gatesAt(level).filter((x) => !skip.includes(x.id));
  for (const gate of run) {
    for (const m of gate.run(site)) problems.push({ gate: gate.id,
      items: gate.items, where: m.where, message: m.message });
  }
  const gaps = [];
  const v = links.vitalsFrom(lighthouse);
  if (v === null) gaps.push({ gate: 'vitals-lab', items: [9],
    note: 'no lab run given: Core Web Vitals not measured (pass '
      + '--lighthouse <json or folder>); field data has no source yet' });
  else for (const m of v) problems.push({ gate: 'vitals-lab', items: [9],
    where: m.where, message: m.message });
  if (skip.length) gaps.push({ gate: 'origin-later', items: [],
    note: `no domain yet: ${skip.join(', ')} run at handover, when the `
      + 'client names the domain' });
  if (site.mode === 'dir') gaps.push({ gate: 'live-only', items: [7, 19],
    note: 'folder mode cannot see http to https, www, the 404 status '
      + 'or bot answers: run the checker on the live address' });
  return { ok: problems.length === 0, gates: run.length + 1, gaps,
    problems };
}

export function formatReport(r) {
  const lines = r.problems.map((p) => `FAIL [${p.items.join(',')} `
    + `${p.gate}] ${p.where}: ${p.message}`);
  for (const gp of r.gaps) lines.push(`GAP [${gp.items.join(',')} `
    + `${gp.gate}] ${gp.note}`);
  lines.push(r.ok ? `seo-geo: pass (${r.gates} gates, ${r.gaps.length} `
    + 'named gaps)' : `seo-geo: ${r.problems.length} problems`);
  return lines.join('\n');
}
