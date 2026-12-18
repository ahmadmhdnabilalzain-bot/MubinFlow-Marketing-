// LEDGER 4oa: every HorizonX thing and claim has a row; every row is held
// by a file of ours that exists, or is a named gap with its unit.
import fs from 'node:fs';
import path from 'node:path';

export const FAMILIES = new Set(['template', 'section', 'component',
  'design-system', 'dashboard', 'ui-kit', '3d-site', 'texture', 'shader',
  'mockup', 'image-effect', 'cursor', 'orb', 'sound', 'icon', 'logo',
  'game-asset', 'tool-editor', 'agent-interface', 'docs', 'other',
  'claim']);
export const PARTS = ['a', 'b', 'c'];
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

/** The /explore URLs, sorted; part a takes the first ceil(n/2). */
export function exploreSplit(urls) {
  const ex = urls.filter((u) => u.startsWith(`${SITE}/explore`)).sort();
  const half = Math.ceil(ex.length / 2);
  return { a: ex.slice(0, half), b: ex.slice(half) };
}

export function shotsList(root, part) {
  const f = path.join(root, 'lab', `w-hx-${part}`, 'shots.sha256');
  if (!fs.existsSync(f)) return null;
  return new Set(fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)
    .map((l) => l.trim().split(/\s+/)[1]));
}

/** Returns a list of problems; empty means the catalogue holds. */
export function check({ root, map, parts, pending = [], lists = {} }) {
  const bad = [];
  for (const p of PARTS) {
    const has = parts[p] !== undefined;
    if (pending.includes(p) && has) {
      bad.push(`part ${p} is merged: remove it from pending in sitemap`);
    }
    if (!pending.includes(p) && !has) bad.push(`part ${p} file missing`);
  }
  const rows = PARTS.flatMap((p) => (parts[p] || []).map((r) => [p, r]));
  const seen = new Set(rows.filter(([, r]) => r.family !== 'claim')
    .map(([, r]) => flat(r.url)));
  const all = sitemapUrls(map);
  const split = exploreSplit(all);
  const need = [];
  for (const u of all) {
    if (!u.startsWith(`${SITE}/explore`)) need.push(u);
  }
  for (const p of ['a', 'b']) if (!pending.includes(p)) need.push(...split[p]);
  for (const u of need) if (!seen.has(u)) bad.push(`no row for ${u}`);
  for (const [p, r] of rows) bad.push(...rowProblems(root, p, r, lists));
  return bad;
}

export function rowProblems(root, part, r, lists = {}) {
  const bad = [];
  const id = `${part}:${r.id || flat(r.url)}`;
  if (!FAMILIES.has(r.family)) bad.push(`${id}: family ${r.family}`);
  if (!flat(r.url).startsWith(SITE)) bad.push(`${id}: url`);
  const gap = r.gap;
  if (!(Array.isArray(r.ours) && r.ours.length) && !gap) {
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
  if (!list) return [`${id}: no lab/w-hx-${part}/shots.sha256 list`];
  const files = (Array.isArray(c) ? c.map((v) => ['file', v])
    : typeof c === 'string' ? [['file', c]] : Object.entries(c))
    .filter(([k]) => k !== 'note');
  for (const f of files.map(([, v]) => flat(v))) {
    if (!list.has(f)) bad.push(`${id}: ${f} not in shots.sha256`);
  }
  if (!files.length) bad.push(`${id}: empty capture`);
  return bad;
}
