// LEDGER 4tn, 4tp, 4ts: build the register of every owner rule, one row
// each, from the owner's own files (never retyped) and the maps that say
// how each item is held. `node tools/rules-register.mjs build` writes it.
import fs from 'node:fs';
import path from 'node:path';
import { ledgerEntries, pieces, squash } from './rules-register-parse.mjs';
import { SOURCES } from './rules-register-sources.mjs';
import { appliesTo, parseSpec } from './rules-register-spec.mjs';
import { UI1, UI2 } from './rules-map-ui.mjs';
import { UI3 } from './rules-map-ui3.mjs';
import { LOGO } from './rules-map-logo.mjs';
import { CARD } from './rules-map-card.mjs';
import { SEO_EXTRA } from './rules-map-seo.mjs';
import { OWNER } from './rules-map-owner.mjs';
import { GATES as SEO_GATES } from './seo-geo-gates.mjs';
import { GATES as LOGO_GATES } from './logo-bans.mjs';
import { GATES as CARD_GATES } from './card-bans.mjs';

const read = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
const pad2 = (n) => String(n).padStart(2, '0');

const row = (id, source, words, applies, spec, extra = {}) => ({
  id, source, words: pieces(words), applies: appliesTo(applies, words),
  ...parseSpec(spec), ...extra });

/** How the SEO standard's table holds each item: n -> its text. */
function seoTable(root) {
  const t = {};
  for (const l of read(root, 'docs/standards/seo-geo-bans.md').split('\n')) {
    const m = /^\| (\d+) \| (.*) \|$/.exec(l);
    if (m) t[+m[1]] = m[2];
  }
  return t;
}

function seoSpec(n, table) {
  const gates = SEO_GATES.filter((g) => g.items.includes(n))
    .map((g) => `seo:${g.id}`);
  if (!gates.length) return SEO_EXTRA[n];
  return /rubric/i.test(table[n] ?? '') ? `r:strategy|${gates}`
    : `c:${gates}`;
}

/** A logo item a real gate of logo-bans.mjs enforces is code; the rest
 * keeps the map's own word (planned, review or one of ours). */
function cardSpec(n) {
  const hit = Object.entries(CARD_GATES).filter(([, v]) => v.includes(n))
    .map(([k]) => `card:${k}`);
  return hit.length ? `c:${hit}` : CARD[n];
}

function logoSpec(n) {
  const hit = Object.entries(LOGO_GATES).filter(([, v]) => v.includes(n))
    .map(([k]) => `logo:${k}`);
  return hit.length ? `c:${hit}` : LOGO[n];
}

const MAPS = {
  'ui-bans': (i) => UI1[pad2(i.n)],
  'ui-bans-2': (i) => UI2[i.id.slice(4)],
  'ui-bans-3': (i) => UI3[i.n],
  logo: (i) => logoSpec(i.n), card: (i) => cardSpec(i.n),
};

/** One row per item of each numbered or bulleted owner list. */
export function listRows(root) {
  const table = seoTable(root);
  const out = [];
  for (const s of SOURCES) {
    for (const i of s.read(root)) {
      // withdrawn by the owner (5bb): no row, nothing to hold
      if (/^Withdrawn/.test(i.text)) continue;
      const spec = s.key === 'seo' ? seoSpec(i.n, table) : MAPS[s.key](i);
      if (!spec) throw new Error(`unclassified: ${i.id}`);
      const ledger = /^ui2-[ES]/.test(i.id) ? '4sf' : s.ledger;
      out.push(row(i.id, { ledger, file: s.file, n: i.n,
        group: i.group }, i.text, s.applies, spec));
    }
  }
  return out;
}

/** The text of each readings file (the lead's words, moved out of the
 * ledger), squashed, by path. */
function readings(root) {
  const dir = 'docs/ledger/readings';
  if (!fs.existsSync(path.join(root, dir))) return [];
  return fs.readdirSync(path.join(root, dir)).sort().map((f) => [
    `${dir}/${f}`, squash(read(root, `${dir}/${f}`))]);
}

/** Where a clause's words are: the ledger entry first, else the readings
 * file that holds them. Returns { file, text }. */
function homeOf(r, ents, reads) {
  const own = ents.get(r.ledger) ?? '';
  const has = (t) => t.includes(squash(r.from))
    && (!r.to || t.includes(squash(r.to)));
  if (has(own)) return { file: 'LEDGER.md', text: own };
  const hit = reads.find(([, t]) => has(t));
  if (!hit) throw new Error(`no words for ${r.id}`);
  return { file: hit[0], text: hit[1] };
}

/** Hand-split clauses of owner rules, copied out of LEDGER.md or, for
 * the lead's own wording, docs/ledger/readings. */
export function ownerRows(root) {
  const ents = ledgerEntries(read(root, 'LEDGER.md'));
  const reads = readings(root);
  return OWNER.map((r) => {
    const { file, text } = homeOf(r, ents, reads);
    const a = text.indexOf(squash(r.from));
    const b = r.to ? text.indexOf(squash(r.to), a) : a;
    const end = b + squash(r.to || r.from).length;
    return row(r.id, { ledger: r.ledger, file }, text.slice(a, end),
      r.applies, r.spec);
  });
}

/** The ledger ids the owner lists and clauses already cover. */
export const LISTED = new Set(['4sd', '4se', '4sf', '4sh', '4ta', '4tb',
  '4tc', ...OWNER.map((r) => r.ledger)]);
