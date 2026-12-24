// Build, measure, catalogue. No paid model is called anywhere here.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MARKETING_ENVIRONMENTS } from './envs.mjs';
import { exportGlb } from './glb.mjs';
import { measure, checkBudget, overStart } from './budgets.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** The model files of this folder: every models-*.mjs, so a unit adds a
 * file and nothing else (LEDGER 4tl). Each exports arrays of items. */
export const isModelFile = (f) => /^models-[a-z0-9-]+\.mjs$/.test(f);
export const MODEL_FILES = fs.readdirSync(HERE).filter(isModelFile).sort();

const found = await Promise.all(
  MODEL_FILES.map((f) => import(pathToFileURL(path.join(HERE, f)).href)),
);

export const MARKETING_ITEMS = [
  ...found.flatMap((m) => Object.values(m).filter(Array.isArray).flat()),
  ...MARKETING_ENVIRONMENTS,
];

export const sha256 = (buf) =>
  crypto.createHash('sha256').update(buf).digest('hex');

function textureMap(root) {
  const map = {};
  root.traverse((o) => {
    if (o.isMesh && o.material.userData.tex) {
      map[o.material.name] = o.material.userData.tex;
    }
  });
  return map;
}

/** Build one item: its glb bytes, measurements what is wrong and what is
 * past the starting figures. */
export async function buildItem(item) {
  const root = item.build();
  const stats = measure(root);
  const glb = await exportGlb(root, textureMap(root));
  return { glb, stats, problems: checkBudget(item, stats),
    notes: overStart(item, stats, glb.length) };
}

export function pickItems(ids) {
  if (!ids.length) return MARKETING_ITEMS;
  const out = ids.map((id) => MARKETING_ITEMS.find((i) => i.id === id));
  const bad = ids.filter((_, k) => !out[k]);
  if (bad.length) throw new Error(`unknown item: ${bad.join(', ')}`);
  return out;
}

const LICENCE = (name) => `${name}

Original work made for MubinFlow by our own tools. No rival model,
picture, shader or sound was copied or traced.

Released under CC0 1.0 style terms: the maker waives all rights to the
extent the law allows, and you may copy, change, use and sell it with
no credit and no permission. It comes with no warranty of any kind.
`;

const README = (item, row) => `# ${item.name}

- id: \`${item.id}\`
- family: ${item.family}
- tags: ${item.tags.join(', ')}
- triangles: ${row.triangles}; materials: ${row.materials}
- file: \`${item.id}.glb\` (glTF 2.0, PBR metal-rough, ${row.bytes} bytes)
- size in metres (w, h, d): ${row.size.join(' x ')}
- colour: MubinFlow palette by default

Cover: \`covers/${item.id}.webp\`. The .glb and the 12 second loop are
held outside git; their sha256 are in \`sha256.json\`.
`;

export function writeItemDocs(dir, item, row) {
  const d = path.join(dir, 'items', item.id);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'LICENCE.txt'), LICENCE(item.name));
  fs.writeFileSync(path.join(d, 'README.md'), README(item, row));
}

export function catalogueRow(item, built, extra = {}) {
  const { stats, glb } = built;
  return {
    id: item.id,
    name: item.name,
    family: item.family,
    tags: item.tags,
    triangles: stats.triangles,
    materials: stats.materials,
    size: stats.size.map((v) => Math.round(v * 1000) / 1000),
    bytes: glb.length,
    glb: sha256(glb),
    licence: 'CC0 1.0 style, our own',
    cover: `covers/${item.id}.webp`,
    ...extra,
  };
}
