// The copy standard distilled from a leaders study (4qn): load it,
// check its evidence, and render it short enough for an agent prompt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { words } from './leaders-parse.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
export const DIR = path.join(ROOT, 'org/leaders');
const norm = (s) => (s || '').toLowerCase().replace(/[’‘]/g, "'")
  .replace(/\s+/g, ' ').trim();

export const fileOf = (category, dir = DIR) =>
  path.join(dir, `${category}.json`);

// Long text is stored as {"wrap": [pieces]} so no JSON line passes 80
// characters; reading joins the pieces back.
const WRAP_AT = 52;
export function wrapText(v) {
  if (typeof v === 'string') {
    if (v.length <= WRAP_AT) return v;
    const pieces = v.match(new RegExp(`.{1,${WRAP_AT}}(\\s|$)|.+`, 'g'));
    return { wrap: pieces };
  }
  if (Array.isArray(v)) return v.map(wrapText);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, wrapText(x)]));
  }
  return v;
}

export function unwrapText(v) {
  if (Array.isArray(v)) return v.map(unwrapText);
  if (v && typeof v === 'object') {
    const k = Object.keys(v);
    if (k.length === 1 && k[0] === 'wrap') return v.wrap.join('');
    return Object.fromEntries(Object.entries(v)
      .map(([n, x]) => [n, unwrapText(x)]));
  }
  return v;
}

export function leadersStandard(category, dir = DIR) {
  const f = fileOf(category, dir);
  if (!fs.existsSync(f)) throw new Error(`no leaders standard: ${category}`);
  return unwrapText(JSON.parse(fs.readFileSync(f, 'utf8')));
}

export function saveStandard(std, dir = DIR) {
  fs.mkdirSync(dir, { recursive: true });
  const text = `${JSON.stringify(wrapText(std), null, 2)}\n`;
  fs.writeFileSync(fileOf(std.category, dir), text);
}

// A hand-reviewed value, when there is one, replaces the parsed value.
export const fieldOf = (s, k) => (s.reviewed && k in s.reviewed
  ? s.reviewed[k] : s[k]) || '';
export const headlineOf = (s) => fieldOf(s, 'headline');
export const leadOf = (s) => fieldOf(s, 'lead');
export const studied = (std) => (std.sites || []).filter((s) => !s.refused);

function range(nums) {
  const a = nums.filter((n) => n > 0).sort((x, y) => x - y);
  if (!a.length) return { min: 0, median: 0, max: 0 };
  return { min: a[0], median: a[Math.floor(a.length / 2)],
    max: a[a.length - 1] };
}

export function rangesOf(std) {
  const s = studied(std);
  const btn = s.flatMap((x) => [fieldOf(x, 'primary'),
    fieldOf(x, 'secondary')])
    .filter(Boolean).map(words);
  return { headlineWords: range(s.map((x) => words(headlineOf(x)))),
    leadWords: range(s.map((x) => words(leadOf(x)))),
    buttonWords: range(btn), sitesCounted: s.length };
}

// Every pattern cites >= 2 studied sites, and every quote is found in
// what that site really shows.
export function checkStandard(std) {
  const problems = [];
  const by = new Map(studied(std).map((s) => [s.site, s]));
  for (const p of std.patterns || []) {
    if ((p.sites || []).length < 2) problems.push(`${p.id}: < 2 sites`);
    for (const site of p.sites || []) {
      if (!by.has(site)) problems.push(`${p.id}: ${site} not studied`);
    }
    for (const q of p.evidence || []) {
      const s = by.get(q.site);
      const hay = s ? norm(['headline', 'lead', 'primary', 'secondary',
        'proof', 'eyebrow', 'title', 'alsoSeen']
        .map((k) => fieldOf(s, k)).join(' | ')) : '';
      if (!hay.includes(norm(q.quote))) {
        problems.push(`${p.id}: quote not on ${q.site}: ${q.quote}`);
      }
    }
  }
  return problems;
}

const line = (p) => `- ${p.rule} (${p.sites.slice(0, 3).join(', ')})`;

export function renderStandard(std, max = 2500) {
  const r = std.ranges || rangesOf(std);
  const heads = studied(std).map((s) => `${s.site}: "${headlineOf(s)}"`)
    .join('\n');
  const parts = [
    `Copy standard from leaders: ${std.category} (${std.studiedOn}).`,
    `First screen: ${std.anatomy.map((a) => a.replace(/ \(.*$/, ''))
      .join(' > ')}.`,
    `Headline ${r.headlineWords.min}-${r.headlineWords.max} words, lead `
      + `${r.leadWords.min}-${r.leadWords.max}, buttons up to `
      + `${r.buttonWords.max} words.`,
    'Do:', ...std.patterns.map(line),
    'Never:', ...std.never.map((n) => `- ${n.rule}`),
    'Leaders say:', heads];
  let out = parts.join('\n');
  while (out.length > max && parts.length > 6) {
    parts.splice(parts.length - 2, 1);
    out = parts.join('\n');
  }
  return out.length > max ? `${out.slice(0, max - 1)}…` : out;
}
