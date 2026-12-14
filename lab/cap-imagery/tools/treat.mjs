// Treatment pipeline: node tools/treat.mjs  (outputs public/out/)
import sharp from 'sharp';
import fs from 'node:fs';
import { loadRaw, toSharp, emit } from './lib/io.mjs';
import { duotone, halftone, grain, misregister, levels } from './lib/ops.mjs';
import { deviceOnGround } from './lib/frame.mjs';

const SRC = 'assets/src', OUT = 'public/out';
const INK = '#0e1a2b', PAPER = '#f2ead8', ACCENT = '#ff5a36';
// Equirect previews: crop a rectilinear-looking band as the "photo".
const CROPS = {
  dunes: { file: 'quarry_02.png', crop: { left: 380, top: 330,
    width: 760, height: 430 } },
  veld: { file: 'goegap.png', crop: { left: 240, top: 300,
    width: 820, height: 460 } },
};
const manifest = [];

async function photo(key, kind) {
  const c = CROPS[key];
  const r = await loadRaw(`${SRC}/${c.file}`, c.crop, 1600, 900);
  levels(r.px, 0.03, 0.97, kind === 'halftone' ? 1.3 : 1);
  if (kind === 'duotone') duotone(r.px, INK, PAPER, 0.9);
  if (kind === 'duoaccent') duotone(r.px, INK, ACCENT, 1.1);
  if (kind === 'halftone') halftone(r.px, r.w, r.h,
    { cell: 9, ink: INK, paper: PAPER });
  if (kind === 'riso') {
    duotone(r.px, '#17205a', '#f6efe0', 1.1);
    misregister(r.px, r.w, r.h, 3, 1, 0);
    misregister(r.px, r.w, r.h, -2, 2, 2);
  }
  grain(r.px, 7, kind === 'riso' ? 30 : 16);
  manifest.push(await emit(toSharp(r), OUT, `${key}-${kind}`));
}

// Transparent device cut-outs: the page supplies the ground.
async function devices() {
  const d = await deviceOnGround(null, `${SRC}/dashboard-desktop.jpg`,
    { w: 1600, h: 1000, sw: 1340, radius: 26, bezel: 10, lift: 60 });
  manifest.push(await emit(d, OUT, 'device-desktop', undefined, true));
  const p = await deviceOnGround(null, `${SRC}/dashboard-phone.jpg`,
    { w: 780, h: 1400, sw: 560, radius: 56, bezel: 12, lift: 50 });
  manifest.push(await emit(p, OUT, 'device-phone', [390, 780], true));
}

const only = process.env.ONLY; // ONLY=devices skips the slow photos
for (const k of only ? [] : Object.keys(CROPS)) {
  for (const t of ['duotone', 'duoaccent', 'halftone', 'riso']) {
    await photo(k, t);
  }
}
await devices();
if (!only) fs.writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 1));
const kb = manifest.flatMap((m) => m.files).reduce((a, f) => a + f.bytes, 0);
console.log(`${manifest.length} images, ${(kb / 1024).toFixed(0)} KB total`);
