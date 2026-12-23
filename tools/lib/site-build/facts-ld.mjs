// The client's own filed facts (place, hours, booked service, products
// with price and stock) as structured data on a built page, through
// packages/schema-ld. A node is written only where the page is of its
// kind or shows what it names. A wrong or empty filed field, or a node
// that fails the validator, fails the build.
import fs from 'node:fs';
import path from 'node:path';
import {
  businessNode, factFaults, productNode, serviceNode, validate,
} from '../../../packages/schema-ld/src/index.ts';
import { ldScript } from '../site-layer.mjs';
import { readSeoPage } from '../seo-geo-page.mjs';
import { unheld } from './names.mjs';

/** The pages that are about the business itself. */
const ABOUT_US = ['home', 'about', 'contact'];
const ASKS_PRICE = /(?:AED|درهم|د\.إ)\s?\d|\d\s?(?:AED|درهم|د\.إ)/i;

/** { facts } the host filed beside the order, or { faults }. */
export function filedFactsOf(order) {
  const file = order?.siteFacts?.file;
  if (!file) return { facts: null, faults: [] };
  let facts;
  try { facts = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    return { facts: null, faults: [`site facts: ${file} cannot be read (${
      e.code ?? 'not JSON'})`] };
  }
  const faults = factFaults(facts).map((f) => `site facts: ${f}`);
  return { facts: faults.length ? null : facts, faults };
}

const plain = (s) => String(s).toLowerCase().replace(/,(?=\d{3})/g, '')
  .replace(/\s+/g, ' ');
const shows = (text, words) => text.includes(plain(words));
const priceShown = (text, fils) => {
  const aed = fils % 100 === 0 ? String(fils / 100)
    : (fils / 100).toFixed(2);
  return new RegExp(`(?<![\\d.])${aed.replace('.', '\\.')}`
    + '(?:\\.00)?(?!\\.?\\d)').test(text);
};

/** The nodes one page carries. `p`: { key, lang, url, description }. */
function nodesFor(facts, p, site, text) {
  const at = { lang: p.lang, base: site.origin ? `${site.origin}/` : '' };
  const out = [];
  if (facts.place && ABOUT_US.includes(p.key)) {
    out.push(businessNode(site.brand, facts.place, at,
      site.origin ? `${site.origin}${p.url}` : undefined));
  }
  const shown = plain(text);
  const service = facts.service;
  if (service && p.description && shows(shown, service[p.lang])
    && !ASKS_PRICE.test(text)) {
    const by = out.length ? { '@id': `${at.base}#business` }
      : { '@type': 'Organization', name: site.brand };
    out.push(serviceNode(service, p.description, at, by));
  }
  for (const x of facts.products ?? []) {
    if (shows(shown, x.name[p.lang])
      && priceShown(shown, x.priceFils)) {
      out.push(productNode(x, at, site.brand));
    }
  }
  return out;
}

const LD = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

/** What the validator refuses in any block of the page. */
export function ldFaults(file, html) {
  const out = [];
  for (const m of html.matchAll(LD)) {
    let data;
    try { data = JSON.parse(m[1]); } catch {
      out.push(`${file}: structured data does not parse`);
      continue;
    }
    for (const f of validate(data).findings) {
      if (f.level !== 'recommended') {
        out.push(`${file}: structured data: ${f.message}`);
      }
    }
  }
  return out;
}

/** Writes the facts into the pages of `dir`; returns Map file -> faults.
 * `site`: { origin, brand, facts }; `pages`: [{ file, key, lang, url }]. */
export function writeFacts(dir, site, pages) {
  const faults = new Map();
  for (const p of pages) {
    const file = path.join(dir, p.file);
    if (!fs.existsSync(file)) continue;
    let html = fs.readFileSync(file, 'utf8')
      .replace(/<script[^>]*data-mf-facts>[\s\S]*?<\/script>\n/g, '');
    const read = readSeoPage(unheld(html));
    const description = p.description ?? read.meta.description;
    const nodes = site.facts ? nodesFor(site.facts,
      { ...p, description }, site, read.text) : [];
    if (nodes.length) {
      const block = ldScript(nodes).replace('ld+json">',
        'ld+json" data-mf-facts>');
      html = html.replace('</head>', () => `${block}\n</head>`);
      fs.writeFileSync(file, html);
    }
    const bad = ldFaults(p.file, html);
    if (bad.length) faults.set(p.file, bad);
  }
  return faults;
}
