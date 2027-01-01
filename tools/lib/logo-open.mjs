// Opens every file of a built logo kit and measures it: format by its
// own bytes, the sizes a name promises, transparency where a mark must
// sit on any ground, and the Arabic lockup right to left and whole.
import './logo-tsx.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import zlib from 'node:zlib';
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
  // InDesign's package: a zip that names its own type first
  idml: (b) => at(b, 0, 'PK') && b.includes('vnd.adobe.indesign-idml'),
  svg: (b) => /<svg[\s>]/.test(b.toString()) && !!viewBoxOf(b.toString()),
  html: (b) => /<[a-z!]/i.test(b.toString()), json, webmanifest: json,
  xml: (b) => b.toString().startsWith('<?xml'),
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

/** The corner's alpha, and whether any pixel differs from the corner:
 * a picture of one flat colour, or of nothing, shows no ink. */
async function pixels(b) {
  const { createCanvas, loadImage } = req('@napi-rs/canvas');
  const img = await loadImage(b);
  const g = createCanvas(img.width, img.height).getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data;
  let ink = false;
  for (let i = 4; i < d.length && !ink; i += 4) {
    const seen = d[i + 3] > 24 || d[3] > 24;
    ink = seen && [0, 1, 2, 3].some((k) => Math.abs(d[i + k] - d[k]) > 24);
  }
  return { alpha: d[3], ink };
}

// the one picture that is a flat ground by design
const FLAT = /ic_launcher_background/;
const PAINT = /(^|\s)(f\*?|F|S|s|B\*?|b\*?|Tj|TJ|Do|sh)(\s|$)/m;

/** Whether any content stream of a PDF paints something. */
function pdfPaints(b) {
  const s = b.toString('latin1');
  return [...s.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)]
    .some(([, body]) => {
      let text = body;
      try { text = zlib.inflateSync(Buffer.from(body, 'latin1'))
        .toString('latin1'); } catch { /* stored as it is */ }
      return PAINT.test(text);
    });
}

const RASTER = ['png', 'jpg', 'webp'];
const CLEAR = /^logo\/(png\/(?!.*-ground).*|stacked-\w\w-\d+)\.png$/;

async function rasterFaults(p, ext, bytes) {
  let got;
  try { got = await pixels(bytes); }
  catch { return [`${p}: does not open`]; }
  const out = got.ink || FLAT.test(p) ? [] : [`${p}: shows nothing`];
  if (ext === 'png' && CLEAR.test(p) && got.alpha !== 0) {
    out.push(`${p}: not transparent`);
  }
  if (p === 'logo/og-image.png' && got.alpha !== 255) {
    out.push(`${p}: the share image must be opaque`);
  }
  return out;
}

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
  }
  if (RASTER.includes(ext)) out.push(...await rasterFaults(p, ext, bytes));
  if (ext === 'pdf' && !pdfPaints(bytes)) out.push(`${p}: draws nothing`);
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

const W = 256, H = 64;

/** The ink of some path data, fitted to one small box. */
async function inked(G, list) {
  const b = G.union(list.map((d) => G.bbox(G.parsePath(d))));
  const k = [(W - 1) / (b.x1 - b.x0), (H - 1) / (b.y1 - b.y0)];
  const paths = list.map((d) => `<path fill="#000000" d="${G.toD(
    G.mapPoints(G.parsePath(d), (x, y) => [(x - b.x0) * k[0],
      (y - b.y0) * k[1]]))}"/>`).join('');
  return inkMask(await render('<svg xmlns="http://www.w3.org/2000/svg" '
    + `viewBox="0 0 ${W} ${H}">${paths}</svg>`, W, H)).m;
}

const alike = (a, b) => {
  let both = 0, either = 0;
  for (let i = 0; i < a.length; i++) {
    both += a[i] && b[i] ? 1 : 0;
    either += a[i] || b[i] ? 1 : 0;
  }
  return either ? both / either : 0;
};

/** The Arabic names: in the Arabic lockup the mark is to the right of
 * the name; the drawn name is the shaped name itself (a mirrored or cut
 * one does not overlay it) and it stays inside the artboard. `drawn`:
 * the name was drawn as lettering, so it is laid over the name shaped
 * in the lettering's face, not the face a typed name is set in. */
export async function arabicFaults(files, slug, arabicName,
  { drawn = false } = {}) {
  const BKK = await import(new URL(
    '../../packages/brand-kit/src/index.ts', import.meta.url).href);
  const G = await import(new URL(
    '../../packages/brand-kit/src/geometry.ts', import.meta.url).href);
  const by = new Map(files.map((f) => [f.path, f.bytes]));
  const written = drawn
    ? (await import('./lettering-draw.mjs'))
      .draw('arabic', arabicName, null).d
    : G.toD(BKK.shape('ibm-plex-sans-arabic-bold', arabicName).cmds);
  const shaped = await inked(G, [written]);
  const out = [], lockup = `logo/svg/${slug}-arabic-colour.svg`;
  for (const p of [lockup, 'logo/wordmark-ar.svg', 'logo/stacked-ar.svg']) {
    if (!by.has(p)) { out.push(`${p}: missing`); continue; }
    const s = by.get(p).toString(), vb = viewBoxOf(s);
    const paths = [...s.matchAll(/<path[^>]*\sd="([^"]*)"/g)].map((m) => m[1]);
    const boxes = paths.map((d) => G.bbox(G.parsePath(d)));
    const all = G.union(boxes);
    if (all.x0 < -0.5 || all.y0 < -0.5 || all.x1 > vb.w + 0.5
      || all.y1 > vb.h + 0.5) out.push(`${p}: cut at the edge`);
    if (alike(await inked(G, [paths.at(-1)]), shaped) < 0.8) {
      out.push(`${p}: not the name as it is written`);
    }
    if (p === lockup && !(boxes.at(-1).x1 < G.union(boxes.slice(0, -1)).x0)) {
      out.push('arabic lockup: not right to left');
    }
  }
  return out;
}
