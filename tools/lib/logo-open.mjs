// Opens every file of a built logo kit and measures it: format by its
// own bytes, the sizes a name promises, transparency where a mark must
// sit on any ground, and the Arabic lockup right to left and whole.
import './logo-tsx.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { bboxOf, inkMask, render, viewBoxOf } from './logo-ban-raster.mjs';

const req = createRequire(new URL(
  '../../packages/logo-library/package.json', import.meta.url));
const at = (b, i, s) => b.subarray(i, i + s.length).toString('latin1') === s;
const json = (b) => { try { JSON.parse(b.toString()); return true; }
  catch { return false; } };
const starts = (s) => (b) => at(b, 0, s);

const FORMATS = {
  png: starts('\x89PNG'), jpg: starts('\xff\xd8\xff'),
  webp: (b) => at(b, 0, 'RIFF') && at(b, 8, 'WEBP'),
  pdf: (b) => at(b, 0, '%PDF') && b.includes('%%EOF'),
  eps: starts('%!PS'), ico: starts('\x00\x00\x01\x00'),
  docx: starts('PK'), pptx: starts('PK'),
  svg: (b) => /<svg[\s>]/.test(b.toString()) && !!viewBoxOf(b.toString()),
  html: (b) => /<[a-z!]/i.test(b.toString()), json, webmanifest: json,
  xml: (b) => b.toString().startsWith('<?xml'),
  vcf: starts('BEGIN:VCARD'),
  css: (b) => b.length > 0, md: (b) => b.length > 0,
  txt: (b) => b.length > 0,
};

/** Every file under `dir`: [{ path, bytes }]. */
export function filesUnder(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile()).map((e) => {
      const p = path.join(e.parentPath, e.name);
      return { path: path.relative(dir, p), bytes: fs.readFileSync(p) };
    });
}

const pngSize = (b) => [b.readUInt32BE(16), b.readUInt32BE(20)];

/** The width or size a png's own name states. */
function named(p) {
  const n = /(?:favicon|icon|AppIcon|apple-touch-icon|maskable)-(\d+)\.png$/
    .exec(p);
  if (n) return [+n[1], +n[1]];
  const w = /^logo\/png\/.*-(\d+)(?:-ground)?\.png$/.exec(p)
    ?? /^logo\/stacked-\w\w-(\d+)\.png$/.exec(p);
  return w ? [+w[1]] : p === 'logo/og-image.png' ? [1200, 630] : null;
}

async function cornerAlpha(b) {
  const { createCanvas, loadImage } = req('@napi-rs/canvas');
  const img = await loadImage(b);
  const g = createCanvas(img.width, img.height).getContext('2d');
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, 1, 1).data[3];
}

const CLEAR = /^logo\/(png\/(?!.*-ground).*|stacked-\w\w-\d+)\.png$/;

/** Faults of one file: [string]. */
async function fileFaults({ path: p, bytes }) {
  const ext = p.split('.').pop().toLowerCase();
  const out = [];
  if (!FORMATS[ext]) return [`${p}: unknown kind`];
  if (!FORMATS[ext](bytes)) return [`${p}: is not a ${ext} file`];
  if (ext === 'png') {
    const size = pngSize(bytes), want = named(p);
    if (want?.some((v, i) => size[i] !== v)) out.push(`${p}: is ${size}`);
    if (size.some((v) => v < 1)) out.push(`${p}: empty`);
    if (CLEAR.test(p) && await cornerAlpha(bytes) !== 0) {
      out.push(`${p}: not transparent`);
    }
    if (p === 'logo/og-image.png' && await cornerAlpha(bytes) !== 255) {
      out.push(`${p}: the share image must be opaque`);
    }
  }
  if (ext === 'svg') {
    const s = bytes.toString(), vb = viewBoxOf(s);
    const m = inkMask(await render(s, 200,
      Math.max(1, Math.round(200 * vb.h / vb.w))), 32);
    if (!bboxOf(m)) out.push(`${p}: draws nothing`);
  }
  return out;
}

export async function kitFileFaults(files) {
  const out = [];
  for (const f of files) out.push(...await fileFaults(f));
  return out;
}

/** The Arabic names: in the Arabic lockup the mark is to the right of
 * the name, the name is the whole shaped name (same proportions) and it
 * stays inside the artboard. */
export async function arabicFaults(files, slug, arabicName) {
  const BKK = await import(new URL(
    '../../packages/brand-kit/src/index.ts', import.meta.url).href);
  const G = await import(new URL(
    '../../packages/brand-kit/src/geometry.ts', import.meta.url).href);
  const by = new Map(files.map((f) => [f.path, f.bytes.toString()]));
  const boxes = (s) => [...s.matchAll(/<path[^>]*\sd="([^"]*)"/g)]
    .map((m) => G.bbox(G.parsePath(m[1])));
  const out = [];
  const shaped = G.bbox(BKK.shape('noto-sans-arabic-bold', arabicName).cmds);
  const ratio = (b) => (b.x1 - b.x0) / (b.y1 - b.y0);
  const lockup = boxes(by.get(`logo/svg/${slug}-arabic-colour.svg`));
  const name = lockup.at(-1), mark = G.union(lockup.slice(0, -1));
  if (!(name.x1 < mark.x0)) out.push('arabic lockup: not right to left');
  for (const p of [`logo/svg/${slug}-arabic-colour.svg`,
    'logo/wordmark-ar.svg', 'logo/stacked-ar.svg']) {
    const vb = viewBoxOf(by.get(p)), list = boxes(by.get(p));
    const all = G.union(list);
    if (all.x0 < -0.5 || all.y0 < -0.5 || all.x1 > vb.w + 0.5
      || all.y1 > vb.h + 0.5) out.push(`${p}: cut at the edge`);
    if (Math.abs(ratio(list.at(-1)) / ratio(shaped) - 1) > 0.03) {
      out.push(`${p}: the name is not the whole shaped name`);
    }
  }
  return out;
}
