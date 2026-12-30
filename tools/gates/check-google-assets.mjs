#!/usr/bin/env node
// Checks Google Ads RSA, sitelink and callout assets against limits.
// usage: node check-google-assets.mjs assets.json [--json]
// input: {"rsa":{"headlines":[{"text","pin"?}],"descriptions":[...],
//   "paths":["a","b"]},"sitelinks":["text"],"callouts":["text"]}
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const LIM = { headline: 30, description: 90, path: 15, link: 25,
  callout: 25, minH: 3, maxH: 15, minD: 2, maxD: 4, minSitelinks: 4 };

// double-width scripts count as two characters
const WIDE = /[ᄀ-ᇿ⺀-鿿가-힯＀-￯]/;
export const width = (s) => [...s].reduce((n, c) => n + (WIDE.test(c)
  ? 2 : 1), 0);

const text = (x) => (typeof x === 'string' ? x : x.text);

function overLimit(list, max, label) {
  return list.filter((x) => width(text(x)) > max)
    .map((x) => `${label} over ${max}: "${text(x)}"`);
}

function dupes(list, label) {
  const seen = new Set();
  const out = [];
  for (const x of list) {
    const k = text(x).trim().toLowerCase();
    if (seen.has(k)) out.push(`${label} duplicated: "${text(x)}"`);
    seen.add(k);
  }
  return out;
}

function counts(h, d) {
  const out = [];
  if (h.length < LIM.minH) out.push(`needs ${LIM.minH} headlines`);
  if (h.length > LIM.maxH) out.push(`over ${LIM.maxH} headlines`);
  if (d.length < LIM.minD) out.push(`needs ${LIM.minD} descriptions`);
  if (d.length > LIM.maxD) out.push(`over ${LIM.maxD} descriptions`);
  return out;
}

function pins(list, label) {
  const pos = {};
  for (const x of list.filter((y) => y.pin)) {
    pos[x.pin] = (pos[x.pin] || 0) + 1;
  }
  const out = [];
  for (const [p, n] of Object.entries(pos)) {
    if (n === 1) out.push(`${label} position ${p}: one pin removes tests`);
  }
  if (Object.keys(pos).length > 2) out.push(`${label}: pins in 3 positions`);
  return out;
}

export function checkAssets(input) {
  const r = input.rsa || { headlines: [], descriptions: [] };
  const h = r.headlines || [];
  const d = r.descriptions || [];
  const s = input.sitelinks || [];
  const c = input.callouts || [];
  const errors = [...counts(h, d), ...overLimit(h, LIM.headline, 'headline'),
    ...overLimit(d, LIM.description, 'description'),
    ...overLimit(r.paths || [], LIM.path, 'path'),
    ...overLimit(s, LIM.link, 'sitelink'),
    ...overLimit(c, LIM.callout, 'callout'),
    ...dupes(h, 'headline'), ...dupes(d, 'description')];
  const warnings = [...pins(h, 'headline'), ...pins(d, 'description')];
  if (s.length < LIM.minSitelinks) {
    warnings.push(`only ${s.length} sitelinks; 4 or more advised`);
  }
  if (c.length > 0 && c.length < 2) warnings.push('callouts need 2');
  return { ok: errors.length === 0, errors, warnings };
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: check-google-assets.mjs assets.json');
    return 2;
  }
  const r = checkAssets(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    for (const e of r.errors) console.log(`ERROR ${e}`);
    for (const w of r.warnings) console.log(`WARN  ${w}`);
    console.log(r.ok ? 'PASS' : 'FAIL');
  }
  return r.ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
