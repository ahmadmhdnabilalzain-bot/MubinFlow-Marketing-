// Builds tools/lib/asset-3d/props/spec.json from the catalogue rows of
// the 3d-prop-library gap unit: id, name, real-world size in metres
// (width x depth x height) and the material words. The sizes are facts
// about the real objects; every shape is ours.
//   node tools/props-spec.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const OUT = path.join(ROOT, 'tools/lib/asset-3d/props/spec.json');
const UNIT = { cm: 0.01, m: 1, mm: 0.001 };
const N = '([\\d.]+) (cm|m|mm)';
const SIZE = new RegExp(`${N} wide, ${N} deep and ${N} tall, made of `
  + '([\\d,]+) triangles with (\\d+) PBR\\s+materials? in ([^.]*?)\\.');
// Rows whose page gives sizes in another form, set by hand (metres).
const HAND = {
  'medieval-dagger': [0.1, 0.03, 0.373, 'steel, wood and leather'],
  'modular-cliff-wall': [6.37, 2.01, 4.39, 'stone'],
  mosasaurus: [0.9, 5.5, 1.1, 'scales'],
  'oak-barrel': [0.62, 0.62, 0.85, 'wood and metal'],
  'oxygen-tank': [0.36, 0.36, 1.3, 'metal and paint'],
  'pine-tree': [4.5, 4.5, 14, 'wood'],
  'potion-shelf': [0.66, 0.2, 0.8, 'wood, metal and glass'],
  'power-cell': [0.3, 0.2, 0.4, 'metal and paint'],
  'rigged-human-skeleton': [0.5, 0.3, 1.75, 'bone'],
  'round-wooden-shield': [0.82, 0.16, 0.82, 'wood and metal'],
  'scifi-cargo-container': [1.81, 0.58, 0.48, 'steel and paint'],
  'scifi-hatch': [1.2, 0.2, 2.0, 'steel and paint'],
  'scifi-wall-panel': [1.5, 0.15, 2.4, 'steel and paint'],
  'stone-walls-kit': [4, 0.5, 2, 'stone'],
  'tree-stump': [1.48, 1.38, 0.55, 'wood'],
  'wall-torch': [0.15, 0.3, 0.62, 'wood and metal'],
  'wolf-skull': [0.13, 0.25, 0.12, 'bone'],
  'wooden-bucket': [0.33, 0.33, 0.46, 'wood and metal'],
  'street-rat': [0.06, 0.22, 0.08, 'fur'],
};
const text = (x) => (Array.isArray(x) ? x.join('') : x);

export function readRows() {
  const dir = path.join(ROOT, 'org/horizonx-catalogue');
  const rows = [];
  for (const f of ['b']) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, `${f}.json`)));
    for (const k of Object.keys(j)) rows.push(j[k]);
  }
  return rows.filter((r) => r.gap?.unit === '3d-prop-library'
    && r.subtype !== 'Game UI');
}

export function specOf(r) {
  const hand = HAND[r.slug];
  const m = text(r.whatItIs).match(SIZE);
  if (!hand && !m) throw new Error(`${r.slug}: no size`);
  // a page can round a card's depth to 0 cm: two millimetres at least
  const v = (n, u) => Math.max(0.002, Math.round(n * UNIT[u] * 1e4) / 1e4);
  const [w, d, h, mats] = hand ?? [v(m[1], m[2]), v(m[3], m[4]),
    v(m[5], m[6]), m[9]];
  return { id: r.slug, name: r.name.replace(/ 3D Model.*$/, ''),
    w, d, h, mat: mats };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const specs = readRows().map(specOf)
    .sort((a, b) => a.id.localeCompare(b.id));
  const lines = specs.map((s) => ` ${JSON.stringify([s.id, s.name])
    .slice(0, -1)},\n  ${s.w},${s.d},${s.h},${JSON.stringify(s.mat)}]`);
  fs.writeFileSync(OUT, `[\n${lines.join(',\n')}\n]\n`);
  console.log(`wrote ${specs.length} specs`);
}
