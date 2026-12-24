// What the site build reads from the order (W-SITE-BUILD): the signed
// website-brief (the one source of the page list and the languages) and
// website-copy (the words). Free: files only, no model.
import fs from 'node:fs';
import { pairFaults, parseCopy, parseLegal } from './copy-parse.mjs';
import { byLanguage } from '../site-page-text.mjs';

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
  return byLanguage(artifact, doc.body ?? doc);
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
 * is no Arabic page: the Arabic site links the English one. A site in
 * one language has pages in that language only (LEDGER 5bf). */
function pageOf(b, c, langs) {
  const key = keyOf(c.path);
  const legal = LEGAL.test(key);
  const englishOnly = legal && c.englishOnly === true
    && langs.includes('en');
  const parse = legal ? parseLegal : parseCopy;
  const doc = {};
  if (langs.includes('en')) doc.en = parse(c.text.en.body, c.heading);
  if (langs.includes('ar')) {
    // a legal page's browser title ends in the maker's name ("Terms |
    // Company"), its heading does not
    const title = c.text.ar?.seoTitle;
    const said = legal ? title?.split(/\s+\|\s+/)[0] : title;
    doc.ar = englishOnly ? doc.en : parse(c.text.ar.body, said);
  }
  // every page's layout is read from doc.en (stage, blocks, design): with
  // no English that is the Arabic text; no English page is ever made
  doc.en ??= doc.ar;
  const files = Object.fromEntries(langs.map((l) => [l,
    fileOf(key, l === 'ar' && englishOnly ? 'en' : l)]));
  return { key, name: b.name, purpose: b.purpose, action: b.action,
    path: c.path, files, copy: c, doc,
    ...(legal ? { legal } : {}), ...(englishOnly ? { englishOnly } : {}) };
}

/** Why a legal page cannot be built in the order's one language. */
const noOriginal = (b, c, langs) => (LEGAL.test(keyOf(c.path))
  && c.englishOnly === true && !langs.includes('en')
  ? [`${b.name}: the client's own text is English only and the order is `
    + 'Arabic only: ask the client for the Arabic original'] : []);

const NAMED = [['en', /english/i], ['ar', /arabic/i]];

/** The codes of the languages the signed brief names, and no other. */
const langsOf = (brief) => NAMED.filter(([, re]) => list(brief.languages
  ?.languages).some((n) => re.test(n))).map(([code]) => code);

/** { pages, languages } from the two documents, or { faults }. A page
 * marked "later" is not built; a "must" or "should" page with no copy
 * stops the build before any spend. */
export function sitePlanOf(brief, copy) {
  const faults = [];
  const pages = [];
  const langs = langsOf(brief);
  if (!langs.length) return { faults: ['website-brief names no language'] };
  for (const b of list(brief.pages)) {
    if (b.priority === 'later') continue;
    const c = copyFor(b, list(copy.pages));
    if (!c) faults.push(`website-copy has no page "${b.name}"`);
    else {
      faults.push(...noOriginal(b, c, langs));
      const page = pageOf(b, c, langs);
      if (!page.legal && langs.length > 1) faults.push(...pairFaults(b.name,
        page.doc.en, page.doc.ar));
      pages.push(page);
    }
  }
  if (!pages.some((p) => p.key === 'home')) faults.push('no home page '
    + '(a page whose path is "/")');
  const keys = pages.map((p) => p.key);
  if (new Set(keys).size !== keys.length) faults.push('two pages share '
    + 'one path');
  pages.sort((a, b) => (a.key === 'home' ? -1 : b.key === 'home' ? 1 : 0));
  return faults.length ? { faults } : { pages, languages: langs,
    faults: [] };
}
