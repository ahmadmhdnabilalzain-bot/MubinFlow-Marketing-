// LEDGER 4oa: every HorizonX thing and claim has a row; every row is held
// by a file of ours that exists, or is a named gap with its unit.
import fs from 'node:fs';
import path from 'node:path';
import { parseList } from './references.mjs';
import { voidProblems } from './verdict-void-rows.mjs';

export const FAMILIES = new Set(['template', 'section', 'component',
  'design-system', 'dashboard', 'ui-kit', '3d-site', 'texture', 'shader',
  'mockup', 'image-effect', 'cursor', 'orb', 'sound', 'icon', 'logo',
  'game-asset', 'tool-editor', 'agent-interface', 'docs', 'other',
  'claim']);
export const SITE = 'https://horizonx.so';

const text = (x) => (Array.isArray(x) ? x.join(' ') : String(x ?? ''));
/** A long URL or path is stored as pieces that join with no space. */
export const flat = (x) => (Array.isArray(x) ? x.join('') : String(x ?? ''));

/** Every URL in the sitemap snapshot, with the group it came from. */
export function sitemapUrls(map) {
  const out = [];
  for (const [group, lines] of Object.entries(map.families)) {
    for (const item of lines.join(' ').split(' ').filter(Boolean)) {
      if (group === 'explore') {
        out.push(item === '.' ? `${SITE}/explore`
          : `${SITE}/explore${item.startsWith('/') ? '' : '/'}${item}`);
      } else out.push(`${SITE}${item === '/' ? '/' : item}`);
    }
  }
  return out;
}

/** Part files and the group each belongs to: d, d2 and d3 are one. */
/** The debt list as full URLs. */
export const debtUrls = (j) => j.urls.join(' ').split(' ').filter(Boolean)
  .map((p) => `${SITE}${p}`);

/** Parts whose captures must be held in their own .sha256 list. */
export const HELD_PARTS = ['a', 'b', 'c'];
export const PART_FILES = ['a', 'b', 'c', 'd', 'd2', 'd3'];
export const groupOf = (p) => (p.startsWith('d') ? 'd' : p);

/** A row's URL as a full address: a path, a string or pieces. */
export const urlOf = (r) => {
  const u = flat(r.url);
  return u.startsWith('/') ? `${SITE}${u}` : u;
};

/** Every .sha256 list a part keeps in lab/w-hx-<part>/ (as entries). */
export function partEntries(root, part) {
  const dir = path.join(root, 'lab', `w-hx-${part}`);
  if (!fs.existsSync(dir)) return null;
  const names = fs.readdirSync(dir).filter((f) => f.endsWith('.sha256'));
  if (!names.length) return null;
  return names.flatMap((n) => parseList(fs.readFileSync(path.join(dir, n),
    'utf8'), `lab/w-hx-${part}/${n}`));
}

export function shotsList(root, part) {
  const e = partEntries(root, part);
  return e ? new Set(e.map((x) => x.path)) : null;
}

/** Returns a list of problems; empty means the catalogue holds.
 * `unassigned` is the debt list: catalogue URLs no part covers yet. It
 * can only shrink: a URL on it that is now covered fails too. */
export function check({ root, map, parts, unassigned = [], lists = {} }) {
  const bad = [];
  for (const p of PART_FILES) {
    if (parts[p] === undefined) bad.push(`part ${p} file missing`);
  }
  const owner = new Map();
  for (const [p, rows] of Object.entries(parts)) {
    for (const r of rows) {
      if (r.family === 'claim') continue;
      const g = groupOf(p);
      const set = owner.get(urlOf(r)) || new Set();
      set.add(g);
      owner.set(urlOf(r), set);
    }
  }
  const debt = new Set(unassigned);
  for (const u of sitemapUrls(map)) {
    const g = owner.get(u);
    if (!g && !debt.has(u)) bad.push(`no row for ${u}`);
    if (g && debt.has(u)) bad.push(`${u} has a row: drop it from unassigned`);
    if (g && g.size > 1) bad.push(`${u} is in parts ${[...g].join(' and ')}`);
  }
  for (const [p, rows] of Object.entries(parts)) {
    for (const r of rows) bad.push(...rowProblems(root, p, r, lists));
  }
  return bad;
}

export function rowProblems(root, part, r, lists = {}) {
  const bad = [];
  const id = `${part}:${r.id || urlOf(r)}`;
  if (!FAMILIES.has(r.family)) bad.push(`${id}: family ${r.family}`);
  if (!urlOf(r).startsWith(SITE)) bad.push(`${id}: url`);
  const gap = r.gap;
  const held = Array.isArray(r.ours) && r.ours.length;
  if (!held && !(gap && Object.keys(gap).length)) {
    bad.push(`${id}: neither ours nor gap`);
  }
  if (gap && (!text(gap.reason).trim() || !text(gap.unit).trim())) {
    bad.push(`${id}: gap needs reason and unit`);
  }
  for (const f of (r.ours || []).map(flat)) {
    if (!fs.existsSync(path.join(root, f))) bad.push(`${id}: no file ${f}`);
  }
  if (r.family === 'claim' && !text(r.quote).trim()) {
    bad.push(`${id}: claim without quoted words`);
  }
  bad.push(...captureProblems(id, part, r, lists));
  bad.push(...voidProblems(root, id, r, part));
  return bad;
}

function captureProblems(id, part, r, lists) {
  const c = r.capture;
  if (r.family === 'claim') return [];
  if (!c) return [`${id}: no capture and no notSeen`];
  if (c.notSeen && !Array.isArray(c)) {
    return text(c.notSeen.reason).trim() ? []
      : [`${id}: notSeen without a reason`];
  }
  const bad = [];
  const list = lists[part];
  const files = (Array.isArray(c) || typeof c === 'string'
    ? [['file', c]] : Object.entries(c))
    .filter(([k]) => k !== 'note').flatMap(([k, v]) => (k === 'files'
      ? v.map(flat) : [typeof v === 'string' || Array.isArray(v)
        ? flat(v) : '']))
    .filter(Boolean);
  if (!Object.keys(c).length) return [`${id}: empty capture`];
  if (!HELD_PARTS.includes(part)) return [];
  if (!list) return [`${id}: no lab/w-hx-${part}/shots.sha256 list`];
  if (!files.length) bad.push(`${id}: no held file in capture`);
  for (const f of files) {
    if (!list.has(f)) bad.push(`${id}: ${f} not in shots.sha256`);
  }
  return bad;
}
