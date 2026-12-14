// Grade generated renders: node tools/gpu-treat.mjs [dir-of-pngs]
// Default dir assets/generated (git-ignored). Jobs: gpu-jobs/grounds.
// Renders are textures only: levels, grade, grain, then AVIF/WebP.
import fs from 'node:fs';
import { loadRaw, toSharp, emit } from './lib/io.mjs';
import { duotone, grain, levels, halftone } from './lib/ops.mjs';

const DIR = process.argv[2] || 'assets/generated';
const INK = '#0e1a2b', PAPER = '#f2ead8', ACCENT = '#ff5a36';
// id -> grade. 'photo' keeps colour but pulls it toward the palette.
const PLAN = {
  'dunes-blue-hour': { g: 'duotone', w: 1536, h: 864 },
  'coral-stone-wall': { g: 'duoaccent', w: 1024, h: 1024 },
  'palm-light-souk': { g: 'duotone', w: 1536, h: 864 },
  'sea-glass': { g: 'halftone', w: 1024, h: 1024 },
  'salt-flat-cracks': { g: 'duotone', w: 1536, h: 864 },
  'mountain-haze': { g: 'duoaccent', w: 1536, h: 864 },
  'palm-shadow-plaster': { g: 'duotone', w: 768, h: 1344 },
};
const manifest = [];
for (const [id, p] of Object.entries(PLAN)) {
  const f = `${DIR}/${id}.png`;
  if (!fs.existsSync(f)) { console.log('missing', id); continue; }
  const r = await loadRaw(f, null, p.w, p.h);
  levels(r.px, 0.02, 0.98, p.g === 'halftone' ? 1.3 : 1);
  if (p.g === 'duotone') duotone(r.px, INK, PAPER, 0.95);
  if (p.g === 'duoaccent') duotone(r.px, INK, ACCENT, 1.1);
  if (p.g === 'halftone') halftone(r.px, r.w, r.h,
    { cell: 8, ink: INK, paper: PAPER });
  grain(r.px, 5, 14);
  manifest.push(await emit(toSharp(r), 'public/out', `gpu-${id}`,
    p.w > 1000 ? [960, 1536] : [480, 768]));
  console.log('graded', id);
}
fs.writeFileSync('public/out/gpu-manifest.json',
  JSON.stringify(manifest.map((m) => m.name)));
