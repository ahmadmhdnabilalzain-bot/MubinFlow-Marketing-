// The element library of ours (LEDGER 4tl, 4tj): kinds, their counts
// and targets, and the records of elements that passed every check.
// Never sold: nothing order-facing reads it as a download.
import { madeByProblems } from './made-by-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(
  new URL(import.meta.url).pathname), '..', '..');
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

/** The checks an element must pass before it counts (plan, section 5). */
export const CHECKS = ['ui-bans', 'record', 'not-copied', 'responsive',
  'arabic', 'quality'];
export const KINDS = ['ui-elements', 'shaders', 'image-looks', 'cursors',
  'logo-marks', 'icons', 'mockups', 'models-3d', 'environments-3d',
  'sounds', 'svg-to-3d'];

export const catalogue = () => J('org/element-library.json');
export const records = (kind) => J(`org/element-library/${kind}.json`);

const flat = (v) => (Array.isArray(v) ? v.join(' ') : v);
const text = (v) => typeof flat(v) === 'string' && flat(v).trim() !== '';

/** An element counts only when every check says pass. "held" (quality
 * while judging is held, 4sm) is not a pass. */
export const passes = (r) => CHECKS.every((c) => r.checks?.[c] === 'pass');
export const passedCount = (recs) => recs.filter(passes).length;

/** Problems in one record, in plain words. */
export function recordProblems(r, kind) {
  const p = [], at = `record ${r?.id ?? '?'}`;
  for (const k of ['id', 'family', 'madeBy']) {
    if (!text(r[k])) p.push(`${at}: ${k} is empty`);
  }
  if (r.kind !== kind) p.push(`${at}: kind is not ${kind}`);
  p.push(...madeByProblems(r, kind));
  if (r.licence !== 'ours-never-sold') {
    p.push(`${at}: licence must be ours-never-sold (4tj)`);
  }
  if (typeof r.costUsd !== 'number' || r.costUsd < 0) {
    p.push(`${at}: costUsd`);
  }
  if (!Array.isArray(r.inputs)) p.push(`${at}: inputs is not a list`);
  for (const c of CHECKS) {
    if (!['pass', 'fail', 'held'].includes(r.checks?.[c])) {
      p.push(`${at}: check ${c} is not pass, fail or held`);
    }
  }
  return p;
}

/** Problems in the catalogue and its record files. */
export function catalogueProblems(cat, read = records) {
  const p = [], seen = new Set();
  for (const k of cat.kinds) {
    if (seen.has(k.id)) p.push(`duplicate kind ${k.id}`);
    seen.add(k.id);
    if (!KINDS.includes(k.id)) p.push(`unknown kind ${k.id}`);
    for (const f of ['theirs', 'target']) {
      if (!Number.isInteger(k[f]) || k[f] < 1) p.push(`${k.id}: ${f}`);
    }
    const broader = k.single ? k.target >= k.theirs : k.target > k.theirs;
    if (!broader) p.push(`${k.id}: target must be above theirs`);
    for (const f of ['madeBy', 'unit', 'theirsFrom']) {
      if (!text(k[f])) p.push(`${k.id}: ${f} is empty`);
    }
    const file = read(k.id), ids = new Set();
    for (const r of file.records) {
      if (ids.has(r.id)) p.push(`${k.id}: duplicate record ${r.id}`);
      ids.add(r.id);
      p.push(...recordProblems(r, k.id));
    }
  }
  for (const id of KINDS) {
    if (!seen.has(id)) p.push(`kind ${id} is missing`);
  }
  return p;
}

/** Where each kind stands: passed against target. */
export function standing(cat, read = records) {
  return cat.kinds.map((k) => ({ id: k.id, target: k.target,
    theirs: k.theirs, passed: passedCount(read(k.id).records) }));
}

/** What exists in code today, counted from the sources (not checked,
 * so not "passed"). Kinds with no source yet count 0. */
export async function recount() {
  const { tsImport } = await import('tsx/esm/api');
  const ts = (f) => tsImport(path.join(ROOT, f), import.meta.url);
  const len = (j) => (Array.isArray(j) ? j.length
    : Object.keys(j.looks ?? j).length);
  const models = await Promise.all(['abstract', 'cafe', 'devices',
    'interior', 'products'].map((n) => ts(
    `tools/lib/asset-3d/models-${n}.mjs`)));
  const sound = J('lab/w-sound-library/catalogue.json');
  return {
    'ui-elements': (await ts('packages/ui-library/src/specs/index.ts'))
      .MARKETING_SPECS.length,
    shaders: len(J('packages/shader-library/src/looks/looks.json')),
    'image-looks': len(J('packages/image-effects/src/looks.json')),
    cursors: (await ts('packages/cursor-library/src/catalogue.ts'))
      .marketingCursorCatalogue().length,
    'logo-marks': (await ts('packages/logo-library/src/catalogue.ts'))
      .MARKETING_LOGOS.length,
    icons: 1,
    mockups: (await ts('packages/mockup-studio/src/models/index.ts'))
      .MARKETING_MODELS.length,
    'models-3d': models.reduce((n, m) => n + Object.values(m)
      .reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0), 0),
    'environments-3d': (await ts('tools/lib/asset-3d/envs.mjs'))
      .MARKETING_ENVIRONMENTS.length,
    sounds: sound.count ?? sound.rows.length,
    'svg-to-3d': 0,
  };
}

/** What exists per kind, computed (never stored): the source scan plus
 * the records of the kind (elements made through the flow). Not checked,
 * so not "passed". `scan` and `read` can be given by a test. */
export async function existing(cat = catalogue(), read = records,
  scan = recount) {
  const n = await scan();
  return Object.fromEntries(cat.kinds.map((k) =>
    [k.id, (n[k.id] ?? 0) + read(k.id).records.length]));
}

/** Order-facing places that must never offer the library as a pack. */
export const SELLING_ROOTS = ['apps/web/src',
  'packages/worker-service/src',
  'packages/marketing/src/marketing/services'];
const OFFER = /element-library|elementLibrary/;
/** The one reader allowed: the maker's picker (LIB-11), which hands a
 * maker elements to design with, never a download. */
export const ALLOWED = [
  'packages/marketing/src/marketing/services/concept-pick.ts'];

export function sellingHits(roots = SELLING_ROOTS, read = (f) =>
  fs.readFileSync(f, 'utf8')) {
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'node_modules') walk(f); }
      else if (/\.(?:tsx?|mjs)$/.test(e.name) && OFFER.test(read(f))) {
        const rel = path.relative(ROOT, f);
        if (!ALLOWED.includes(rel)) hits.push(rel);
      }
    }
  };
  for (const r of roots) walk(path.join(ROOT, r));
  return hits;
}
