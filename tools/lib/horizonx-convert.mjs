// Turns part a and part b rows (their own shapes) into the part c shape:
// url, name, what, behaviour, controls, exports, licence, price, capture,
// ours, gap with a unit. Every field they measured is kept: the ones that
// have no place in the shape go under `measured` unchanged.
import fs from 'node:fs';
import path from 'node:path';
import { parseList } from './references.mjs';

const SITE = 'https://horizonx.so';
const flat = (x) => (Array.isArray(x) ? x.join('') : String(x ?? ''));
const text = (x) => (Array.isArray(x) ? x.join(' ') : String(x ?? ''));
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

// The unit that would close a gap, by family, when the row names none.
export const UNIT_BY_FAMILY = {
  sound: 'w-hx-sound-library', 'game-asset': 'w-hx-game-assets',
  icon: 'w-hx-icon-library', logo: 'w-hx-placeholder-logos',
  shader: 'w-effects-frameworks', texture: 'w-hx-texture-editor',
  component: 'w-hx-tool-library', cursor: 'w-hx-cursor-kit',
  mockup: 'w-hx-mockup-editor', '3d-site': 'w-hx-3d-library',
  'image-effect': 'w-hx-texture-editor',
};
const DEFAULT_UNIT = 'w-hx-templates-library';

/** slug -> paths held in a part's own .sha256 list. */
export function heldBySlug(root, part) {
  const rel = `lab/w-hx-${part}/shots.sha256`;
  const f = path.join(root, rel);
  const out = new Map();
  if (!fs.existsSync(f)) return { out, all: new Set() };
  const all = new Set();
  for (const e of parseList(fs.readFileSync(f, 'utf8'), rel)) {
    all.add(e.path);
    const m = /\/(?:items|shots)\/(?:items\/)?([^/]+)\//.exec(e.path);
    if (!m) continue;
    out.set(m[1], [...(out.get(m[1]) || []), e.path]);
  }
  return { out, all };
}

function gapOf(row, family) {
  const unit = DEFAULT_UNIT;
  return { reason: list(row.lacks).map(String),
    unit: UNIT_BY_FAMILY[family] || unit };
}

const capture = (files, why) => (files?.length ? { files }
  : { notSeen: { reason: why } });

export function convertA(row, held) {
  const slug = flat(row.url).replace(/^\/explore\//, '');
  const keep = ['url', 'family', 'kind', 'what', 'stacks', 'onLoad',
    'onScroll', 'onHover', 'onClick', 'onDrag', 'controls', 'exports',
    'licence', 'price', 'capture', 'ours', 'lacks'];
  const measured = Object.fromEntries(Object.entries(row)
    .filter(([k]) => !keep.includes(k)));
  measured.capture = row.capture;
  const files = held.get(slug);
  const out = {
    url: `${SITE}${flat(row.url)}`, slug, part: 'a',
    family: row.family, kind: row.kind, name: text(row.what),
    what: row.what, stacks: row.stacks,
    behaviour: { load: row.onLoad, scroll: row.onScroll,
      hover: row.onHover, click: row.onClick, drag: row.onDrag },
    controls: list(row.controls), exports: list(row.exports),
    licence: row.licence, price: row.price,
    capture: capture(files, 'no file of this item is held in the list'),
    ours: row.ours, measured };
  if (list(row.lacks).length) out.gap = gapOf(row, row.family);
  return out;
}

export function convertB(row, held) {
  const keep = ['slug', 'url', 'family', 'name', 'whatItIs', 'behaviour',
    'controls', 'exports', 'licence', 'price', 'capture', 'ours', 'gap'];
  const measured = Object.fromEntries(Object.entries(row)
    .filter(([k]) => !keep.includes(k)));
  measured.capture = row.capture;
  const files = held.get(row.slug);
  const ex = row.exports || {};
  return {
    url: flat(row.url), slug: row.slug, part: 'b', family: row.family,
    kind: row.subtype || 'item', name: row.name, what: row.whatItIs,
    stacks: ex.stacks, behaviour: row.behaviour,
    controls: list(row.controls),
    exports: [`formats: ${text(ex.formats)}`,
      ...list(ex.included).map((i) => `includes: ${i}`)],
    licence: row.licence, price: row.price,
    capture: capture(files, 'no file of this item is held in the list'),
    ours: row.ours, gap: row.gap, measured,
  };
}

export function convertPart(root, part, rows) {
  const { out } = heldBySlug(root, part);
  const fn = part === 'a' ? convertA : convertB;
  return rows.map((r) => fn(r, out));
}
