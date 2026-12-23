// Build one material: maps at each size, seam scores, zips, and the
// preview picture and 12 second loop. Writes files, returns a row.
import { CLASSES } from '../frame-rate.mjs';
import { rgbTo709 } from '../rec709.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { generate, halve, encodeMaps, MAP_NAMES } from './maps.mjs';
import { encodePng } from './png.mjs';
import { seamScore, seamOk } from './seam.mjs';
import { zipFiles } from './zip.mjs';
import { LICENCE, readme } from './pack.mjs';
import { buildTex, renderFrame } from './render.mjs';

export const SIZES = [1024, 2048];
export const LOOP = { seconds: 12, fps: CLASSES.animation.deliver, S: 256 };
export const COVER_S = 512;
const COVER_PHASE = 0.04;

export const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// A stable seed per material, from its id.
export function seedOf(id) {
  return parseInt(sha(id).slice(0, 8), 16) | 0;
}

// Worst seam ratio over a map's two directions.
function worst(map, n) {
  const s = seamScore(map.data, n, n, map.ch, map.bits === 16 ? 65535 : 255);
  return { ratio: Math.max(s.x, s.y), ok: seamOk(s), x: s.x, y: s.y };
}

// Make, check and write the six maps of one size. Returns the row.
function sizeRow(r, fields, size, dir) {
  if (fields.n !== size) {
    throw new Error(`${r.id}: maps are ${fields.n}, not ${size}`);
  }
  const m = encodeMaps(fields, r.bump);
  const tag = `${size / 1024}k`;
  fs.mkdirSync(path.join(dir, tag), { recursive: true });
  const files = [];
  const seams = {};
  for (const name of MAP_NAMES) {
    const map = m[name];
    const png = encodePng(map.data, size, size, map.ch, map.bits);
    const rel = `${tag}/${r.id}_${name}_${tag}.png`;
    fs.writeFileSync(path.join(dir, rel), png);
    seams[name] = worst(map, size);
    files.push({ path: `${r.id}/${rel}`, name: path.basename(rel),
      bytes: png.length, sha256: sha(png), png });
  }
  return { size, tag, files, seams, m };
}

function writeZip(r, row, dir) {
  const worstOf = (n) => row.seams[n].ratio;
  const items = row.files.map((f) => ({ name: `${r.id}/${f.name}`,
    data: f.png, store: true }));
  const txt = (name, s) => ({ name: `${r.id}/${name}`,
    data: Buffer.from(s, 'utf8') });
  items.push(txt('LICENCE.txt', LICENCE));
  items.push(txt('README.md', readme(r, row.size,
    { albedo: worstOf('albedo'), height: worstOf('height') })));
  const zip = zipFiles(items);
  const name = `${r.id}-${row.tag}.zip`;
  fs.writeFileSync(path.join(dir, name), zip);
  return { path: `${r.id}/${name}`, bytes: zip.length, sha256: sha(zip) };
}

// Pipe raw RGB frames to ffmpeg for the loop.
function encodeLoop(frames, S, outFile) {
  const { seconds, fps } = LOOP;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo',
    '-pix_fmt', 'rgb24', '-s', `${2 * S}x${S}`, '-r', String(fps), '-i',
    '-', '-vf', rgbTo709(), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf',
      '30', '-preset',
    'slow', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'ignore',
    'inherit'] });
  const done = new Promise((res, rej) => {
    ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg'))));
  });
  const total = seconds * fps;
  const img = new Uint8Array(2 * S * S * 3);
  for (let i = 0; i < total; i++) {
    frames(i / total, img);
    ff.stdin.write(Buffer.from(img));
  }
  ff.stdin.end();
  return done;
}

async function previews(r, fields1k, labDir) {
  const half = halve(fields1k);
  const m = encodeMaps(half, r.bump);
  const tex = buildTex(half, m.nrm, m.ao32, half.n);
  fs.mkdirSync(path.join(labDir, 'covers'), { recursive: true });
  fs.mkdirSync(path.join(labDir, 'loops'), { recursive: true });
  const big = new Uint8Array(2 * COVER_S * COVER_S * 3);
  renderFrame(tex, COVER_S, COVER_PHASE, big);
  const png = encodePng(big, 2 * COVER_S, COVER_S, 3);
  const cover = path.join(labDir, 'covers', `${r.id}.webp`);
  const res = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f',
    'image2pipe', '-i', '-', '-c:v', 'libwebp', '-quality', '82', cover],
  { input: png });
  if (res.status !== 0) throw new Error('ffmpeg webp failed');
  const loop = path.join(labDir, 'loops', `${r.id}.mp4`);
  await encodeLoop((p, img) => renderFrame(tex, LOOP.S, p, img), LOOP.S,
    loop);
  return { cover, loop };
}

// opts: { outDir, labDir, sizes, previews, seed }
export async function buildMaterial(r, opts) {
  const sizes = [...(opts.sizes ?? SIZES)].sort((a, b) => b - a);
  const seed = opts.seed ?? seedOf(r.id);
  const dir = path.join(opts.outDir, r.id);
  fs.mkdirSync(dir, { recursive: true });
  let fields = generate(r, sizes[0], seed);
  const rows = {};
  let k1 = null;
  for (const size of sizes) {
    while (fields.n > size) fields = halve(fields);
    const row = sizeRow(r, fields, size, dir);
    row.zip = writeZip(r, row, dir);
    rows[row.tag] = row;
    if (size === 1024) k1 = fields;
  }
  let pics = null;
  if (opts.previews && k1) pics = await previews(r, k1, opts.labDir);
  return summarise(r, seed, rows, pics);
}

function fileRow(file) {
  const b = fs.readFileSync(file);
  return { name: path.basename(file), bytes: b.length, sha256: sha(b) };
}

function summarise(r, seed, rows, pics) {
  const out = { id: r.id, name: r.name, family: r.family, seed,
    tileM: r.tileM, bump: r.bump, sizes: {} };
  for (const [tag, row] of Object.entries(rows)) {
    out.sizes[tag] = {
      zip: row.zip,
      maps: row.files.map((f) => ({ path: f.path, bytes: f.bytes,
        sha256: f.sha256 })),
      seam: Object.fromEntries(Object.entries(row.seams).map(([n, s]) =>
        [n, +s.ratio.toFixed(2)])),
      seamOk: Object.values(row.seams).every((s) => s.ok),
    };
  }
  if (pics) out.preview = { cover: fileRow(pics.cover),
    loop: fileRow(pics.loop), loopSeconds: LOOP.seconds, fps: LOOP.fps };
  return out;
}
