// The sector of a website order (LEDGER 5af, 5ag): its row in
// org/sector-bar.json and the recording stores of its reference sites,
// which code screenshots our build against. No guide or study page is
// read: nothing here is handed to an agent. Pure reading.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FALLBACK, ROW_OF } from './sector-bar-map.mjs';

// not import.meta.dirname: the web app bundles this through the gateway
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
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

const STORES = 'org/rule-data/bar-stores.json';

/** The order's sector row and its reference sites' recording stores. */
export function barFor(order, root = rootNow) {
  const row = rowFor(order, root);
  if (!row) return { ok: false, row: null, studies: [],
    why: 'the order names no sector, so it has no sector row' };
  const names = readJson(path.join(root, STORES)).rows[row.id] ?? [];
  return { ok: true, row, why: '',
    studies: names.map((store) => ({ store })) };
}
