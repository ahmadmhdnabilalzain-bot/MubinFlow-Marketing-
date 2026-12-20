// Search basics of a BUILT site folder (LEDGER 4nj): per page title,
// description, canonical, language and direction, one h1, hreflang
// ar/en pairs, JSON-LD; per site robots.txt, sitemap.xml, llms.txt
// and the Organization and WebSite markup. It reads files only: no
// network, no paid call. It reads one build; it does not say any
// search engine accepts or ranks the site.
import fs from 'node:fs';
import path from 'node:path';
import { readPage, noindex } from './site-page.mjs';

export const LIMITS = { title: [15, 65], description: [50, 170] };

export function pagesOf(root) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.html?$/i.test(e.name)) out.push(p);
    }
  };
  walk(root);
  return out.sort();
}

export const urlOf = (root, file, origin) => {
  const rel = path.relative(root, file).split(path.sep).join('/')
    .replace(/(^|\/)index\.html?$/i, '$1');
  return `${origin}/${rel}`;
};

function pageProblems(url, p, origin) {
  const e = [];
  const say = (m) => e.push(`${url}: ${m}`);
  const [t0, t1] = LIMITS.title;
  const [d0, d1] = LIMITS.description;
  if (!p.title) say('no title');
  else if (p.title.length < t0 || p.title.length > t1) {
    say(`title is ${p.title.length} characters, want ${t0} to ${t1}`);
  }
  if (!p.description) say('no meta description');
  else if (p.description.length < d0 || p.description.length > d1) {
    say(`description is ${p.description.length} characters, `
      + `want ${d0} to ${d1}`);
  }
  if (!p.canonical) say('no canonical');
  else if (!p.canonical.startsWith(`${origin}/`)) {
    say(`canonical ${p.canonical} is not an absolute address on the site`);
  }
  if (!p.lang) say('html has no lang');
  if (p.lang.startsWith('ar') && p.dir !== 'rtl') say('Arabic page not rtl');
  if (p.h1 !== 1) say(`${p.h1} h1 headings, want 1`);
  if (!p.viewport) say('no viewport meta');
  if (p.ld.some((x) => x.invalid)) say('JSON-LD does not parse');
  return e;
}

function hreflangProblems(pages, langs) {
  const e = [];
  const byUrl = new Map(pages.map((x) => [x.url, x]));
  for (const x of pages) {
    if (noindex(x.p) || x.p.alternates.length === 0) continue;
    const got = x.p.alternates.map((a) => a.lang);
    for (const l of [...langs, 'x-default']) {
      if (!got.includes(l)) e.push(`${x.url}: hreflang lacks ${l}`);
    }
    if (!x.p.alternates.some((a) => a.href === x.url)) {
      e.push(`${x.url}: hreflang does not list the page itself`);
    }
    for (const a of x.p.alternates) {
      const back = byUrl.get(a.href);
      if (!back) e.push(`${x.url}: hreflang ${a.lang} -> ${a.href} `
        + 'is not a page of the build');
      else if (!back.p.alternates.some((b) => b.href === x.url)) {
        e.push(`${a.href}: no return hreflang to ${x.url}`);
      }
    }
  }
  return e;
}

function markupProblems(pages) {
  const types = new Set(pages.flatMap((x) => x.p.ld)
    .flatMap((n) => [].concat(n['@type'] ?? [])));
  return ['Organization', 'WebSite'].filter((t) => !types.has(t))
    .map((t) => `site: no ${t} JSON-LD on any page`);
}

function fileProblems(root, origin, pages) {
  const e = [];
  const read = (f) => fs.existsSync(path.join(root, f))
    ? fs.readFileSync(path.join(root, f), 'utf8') : null;
  const robots = read('robots.txt');
  if (robots === null) e.push('site: no robots.txt');
  else {
    if (/^\s*disallow:\s*\/\s*$/im.test(robots)
      && /^\s*user-agent:\s*\*/im.test(robots)) {
      e.push('site: robots.txt blocks everything for all agents');
    }
    if (!/^sitemap:\s*https?:\/\//im.test(robots)) {
      e.push('site: robots.txt names no sitemap');
    }
  }
  const map = read('sitemap.xml');
  if (map === null) e.push('site: no sitemap.xml');
  else {
    const locs = [...map.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
      .map((m) => m[1]);
    for (const x of pages.filter((y) => !noindex(y.p))) {
      if (!locs.includes(x.url)) e.push(`${x.url}: not in sitemap.xml`);
    }
    for (const l of locs) {
      if (!l.startsWith(`${origin}/`)) e.push(`sitemap: ${l} off the site`);
    }
  }
  if (read('llms.txt') === null) e.push('site: no llms.txt');
  return e;
}

/** All problems of a built site; an empty list is a pass. */
export function checkSiteBasics({ root, origin, langs = ['en', 'ar'] }) {
  const files = pagesOf(root);
  if (files.length === 0) return ['site: no HTML pages in the build'];
  const pages = files.map((f) => ({ url: urlOf(root, f, origin),
    p: readPage(fs.readFileSync(f, 'utf8')) }));
  return [...pages.flatMap((x) => pageProblems(x.url, x.p, origin)),
    ...hreflangProblems(pages, langs), ...markupProblems(pages),
    ...fileProblems(root, origin, pages)];
}
