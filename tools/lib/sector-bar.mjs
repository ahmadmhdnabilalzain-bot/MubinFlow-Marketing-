// The owner's minimum website, sector by sector (LEDGER 5af, 5ag): the
// row an order's sector reads (org/sector-bar.json), the guides it must
// open (any-site.md and the row's own) and the points in them. A guide
// that is missing, or a row that is not marked as studied, makes the bar
// not ready: the caller refuses, never passes. Pure reading.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FALLBACK, ROW_OF } from './sector-bar-map.mjs';
import { studiesOf } from './sector-bar-studies.mjs';

// not import.meta.dirname: the web app bundles this through the gateway
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const DIR = 'skills/taste/library/sector-bars';
let rootNow = REPO;

/** Tests only: read the bar from a stand-in root. Returns an undo. */
export function useBarRoot(dir) {
  const was = rootNow;
  rootNow = dir;
  return () => { rootNow = was; };
}
export const barRoot = () => rootNow;

const list = (v) => (Array.isArray(v) ? v : []);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const barData = (root = rootNow) =>
  readJson(path.join(root, 'org/sector-bar.json'));

const words = (s) => String(s ?? '').toLowerCase().match(/[a-z]{4,}/g)
  ?? [];

/** The row whose id shares the most words with the order's own. */
function nearestByWords(rows, text) {
  const has = new Set(words(text));
  const score = (r) => words(r.id).filter((w) => has.has(w)).length;
  const best = [...rows].sort((a, b) => score(b) - score(a))[0];
  return best && score(best) > 0 ? best : null;
}

/** The order's row: { id, how: 'exact' | 'nearest', from }, or null
 * when the order names no sector at all. */
export function rowFor(order, root = rootNow) {
  const rows = list(barData(root).sectors);
  const sector = String(order?.sector ?? '').trim();
  const text = `${sector} ${order?.sectorWords ?? ''}`.trim();
  if (!text) return null;
  const by = (id) => rows.find((r) => r.id === id);
  const own = rows.find((r) => r.id === sector
    || list(r.sectors).includes(sector));
  if (own) return { id: own.id, how: 'exact', from: sector };
  const listed = list(ROW_OF[sector]);
  const hit = listed.map(by).find(Boolean);
  if (hit) {
    return { id: hit.id, how: hit.id === listed[0] ? 'exact' : 'nearest',
      from: sector };
  }
  const near = nearestByWords(rows, text) ?? by(FALLBACK);
  return near ? { id: near.id, how: 'nearest', from: sector || text }
    : null;
}

const LEAST = /least|must|points|floor|checks?\b|yes or no/i;
const NOT_POINTS = /weak|principle|scene|avoid|example|small business/i;
const NUMBERED = /^\s{0,3}\d{1,2}[.)]\s/;
const ITEM = /^\s{0,3}(?:[-*]|\d{1,2}[.)])\s+(.*)$/;

/** The list items of a markdown text, a wrapped item joined. */
function itemsOf(lines) {
  const out = [];
  let open = false;
  for (const line of lines) {
    const m = ITEM.exec(line);
    if (m) { out.push(m[1].trim()); open = true; continue; }
    const more = open && /^\s{2,}\S/.test(line);
    if (more) out[out.length - 1] += ` ${line.trim()}`;
    else open = false;
  }
  return out;
}

/** Sections of a guide: [{ head, lines }], the preamble headless. */
function sectionsOf(text) {
  const out = [{ head: '', lines: [] }];
  for (const line of String(text).split('\n')) {
    const h = /^#{2,4}\s+(.*)$/.exec(line);
    if (h) out.push({ head: h[1], lines: [] });
    else out.at(-1).lines.push(line);
  }
  return out;
}

/** The guide's points: the list under the heading that names them
 * (yes or no, the least, must); else its numbered checks, whatever
 * section they stand in; else every list. Principles, scenes and weak
 * versions are never points. */
export function pointsOf(text) {
  const all = sectionsOf(text).filter((s) => !NOT_POINTS.test(s.head));
  const named = all.filter((s) => LEAST.test(s.head));
  if (named.length > 0) return named.flatMap((s) => itemsOf(s.lines));
  const counted = all.filter((s) => s.lines.some((l) => NUMBERED.test(l)));
  return (counted.length > 0 ? counted : all)
    .flatMap((s) => itemsOf(s.lines));
}

function guide(root, rel, label, prefix, problems) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) {
    problems.push(`${label} is missing (${rel})`);
    return null;
  }
  const text = fs.readFileSync(file, 'utf8');
  const points = pointsOf(text).map((t, i) => ({ id: `${prefix}-${i + 1}`,
    text: t }));
  if (points.length === 0) problems.push(`${label} holds no points`);
  return { rel, text, points };
}

/** A row is studied when its guide is filed and every reference of the
 * row carries a `studied` mark. */
function unstudied(row) {
  if (!row.guide) return `sector ${row.id} has no guide`;
  const left = list(row.references).filter((r) => !r.studied);
  return left.length > 0 ? `sector ${row.id} is not marked as studied: `
    + `${left.length} reference(s) without a mark` : null;
}

/** The bar of one order: { ok, row, points, guides, why }. */
export function barFor(order, root = rootNow) {
  const row = rowFor(order, root);
  if (!row) return { ok: false, row: null, points: [], guides: [],
    studies: [], missing: [],
    why: 'the order names no sector, so it has no sector row' };
  const data = barData(root);
  const found = data.sectors.find((s) => s.id === row.id);
  const problems = [unstudied(found)].filter(Boolean);
  const any = guide(root, `${DIR}/any-site.md`, 'any-site.md', 'any',
    problems);
  if (data.anySite?.studied === false) {
    problems.push('any-site.md is not marked as studied');
  }
  const own = found.guide ? guide(root, found.guide,
    `the guide of ${row.id}`, row.id, problems) : null;
  const guides = [any, own].filter(Boolean);
  return { ok: problems.length === 0, row, guides,
    ...studiesOf(root, own?.text ?? ''),
    points: guides.flatMap((g) => g.points), why: problems.join('; ') };
}
