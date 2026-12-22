// What the site build reads from the order (W-SITE-BUILD): the signed
// website-brief (the one source of the page list and the languages) and
// website-copy (the words). Free: files only, no model.
import fs from 'node:fs';
import { pairFaults, parseCopy, parseLegal } from './copy-parse.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD')
  .replace(/[^a-z0-9]+/g, ' ').trim();

/** The body of the latest filed record of an artifact, or null. */
export function docOf(order, artifact, read = readJson) {
  const rec = list(order.records).findLast((r) => r.artifact === artifact
    && r.files?.some((f) => f.endsWith('.json')));
  const file = rec?.files.find((f) => f.endsWith('.json'));
  if (!file) return null;
  const doc = read(file);
  return doc.body ?? doc;
}

/** True when the order holds what a whole site is built from. */
export const hasSiteDocs = (order) => ['website-brief', 'website-copy']
  .every((a) => list(order.records).some((r) => r.artifact === a));

const pathKey = (p) => String(p).replace(/^https?:\/\/[^/]+/, '')
  .replace(/^\/|\/$/g, '').replace(/\.html$/, '');

/** The key of a page from its path: '/' is home. */
export const keyOf = (p) => (pathKey(p) || 'home').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-');

// each language has its own address (SEO gate 61)
const fileOf = (key, lang) =>
  `${lang}/${key === 'home' ? 'index' : key}.html`;

/** The address of a page file on the site. */
export const urlOf = (file) => `/${file.replace(/(^|\/)index\.html$/, '$1')}`;

/** A brief page's copy: the same name, else the same path. */
function copyFor(brief, pages) {
  const name = norm(brief.name);
  return pages.find((p) => norm(p.heading) === name)
    ?? pages.find((p) => keyOf(p.path) === keyOf(`/${name
      .replace(/ /g, '-')}`))
    ?? (name === 'home' ? pages.find((p) => keyOf(p.path) === 'home')
      : undefined);
}

const LEGAL = /^(privacy|terms)$/;

/** Legal pages are the client's own text. With no Arabic original there
 * is no Arabic page: the Arabic site links the English one. */
function pageOf(b, c) {
  const key = keyOf(c.path);
  const legal = LEGAL.test(key);
  const englishOnly = legal && c.englishOnly === true;
  const parse = legal ? parseLegal : parseCopy;
  const en = parse(c.english, c.heading);
  // a legal page's browser title ends in the maker's name, its heading
  // does not: "شروط الاستخدام | Company"
  const said = legal ? c.seo?.titleAr?.split(/\s+\|\s+/)[0]
    : c.seo?.titleAr;
  const ar = englishOnly ? en : parse(c.arabic, said);
  const files = { en: fileOf(key, 'en'),
    ar: fileOf(key, englishOnly ? 'en' : 'ar') };
  return { key, name: b.name, purpose: b.purpose, action: b.action,
    path: c.path, files, copy: c, doc: { en, ar },
    ...(legal ? { legal } : {}), ...(englishOnly ? { englishOnly } : {}) };
}

const langsOf = (brief) => {
  const want = list(brief.languages?.languages).join(' ');
  return want.includes('Arabic') ? ['en', 'ar'] : ['en'];
};

/** { pages, languages } from the two documents, or { faults }. A page
 * marked "later" is not built; a "must" or "should" page with no copy
 * stops the build before any spend. */
export function sitePlanOf(brief, copy) {
  const faults = [];
  const pages = [];
  for (const b of list(brief.pages)) {
    if (b.priority === 'later') continue;
    const c = copyFor(b, list(copy.pages));
    if (!c) faults.push(`website-copy has no page "${b.name}"`);
    else {
      const page = pageOf(b, c);
      if (!page.legal) faults.push(...pairFaults(b.name, page.doc.en,
        page.doc.ar));
      pages.push(page);
    }
  }
  if (!pages.some((p) => p.key === 'home')) faults.push('no home page '
    + '(a page whose path is "/")');
  const keys = pages.map((p) => p.key);
  if (new Set(keys).size !== keys.length) faults.push('two pages share '
    + 'one path');
  pages.sort((a, b) => (a.key === 'home' ? -1 : b.key === 'home' ? 1 : 0));
  return faults.length ? { faults } : { pages, languages: langsOf(brief),
    faults: [] };
}
