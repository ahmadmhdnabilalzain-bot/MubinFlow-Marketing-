// Picture file gates for the banned patterns (LEDGER 4sh 64, 66, 71, 76):
// they read the files a page points at, so they take a folder, not text.
import fs from 'node:fs';
import path from 'node:path';

export const MAX_BYTES = 1_000_000;

/** Width and height from a PNG, JPEG, GIF or WebP header, or null. */
export function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  }
  if (b.length > 10 && b.toString('latin1', 0, 3) === 'GIF') {
    return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  }
  if (b.length > 30 && b.toString('latin1', 8, 12) === 'WEBP') {
    return webp(b);
  }
  return b[0] === 0xff && b[1] === 0xd8 ? jpeg(b) : null;
}

function webp(b) {
  const k = b.toString('latin1', 12, 16);
  if (k === 'VP8X') {
    return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  }
  if (k === 'VP8L') {
    const v = b.readUInt32LE(21);
    return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

function jpeg(b) {
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
      return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

/** A root-absolute address is served from the folder itself or from its
 * public/ folder (a lab or app project); the first that holds the file. */
function servedAt(root, rel) {
  const plain = path.join(root, rel);
  const pub = path.join(root, 'public', rel);
  return !fs.existsSync(plain) && fs.existsSync(pub) ? pub : plain;
}

const IMG = /<img\b[^>]*>/gi;
const attr = (tag, n) => new RegExp(`\\b${n}\\s*=\\s*["']([^"']*)`, 'i')
  .exec(tag)?.[1];

function htmlFiles(root) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.html?$/.test(e.name)) out.push(p);
    }
  };
  walk(root);
  return out;
}

/** Each local <img> of the folder, with its file and displayed size. */
export function localImages(root) {
  const out = [];
  for (const f of htmlFiles(root)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(IMG)) {
      const src = attr(m[0], 'src');
      if (!src || /^(https?:|data:|\/\/)/.test(src)) continue;
      const rel = src.split(/[?#]/)[0];
      const file = src.startsWith('/') ? servedAt(root, rel)
        : path.join(path.dirname(f), rel);
      out.push({ page: path.relative(root, f), src, file,
        w: +attr(m[0], 'width') || 0, h: +attr(m[0], 'height') || 0 });
    }
  }
  return out;
}


export const brokenImage = (root) => localImages(root)
  .filter((i) => !fs.existsSync(i.file)).map((i) => (
    { gate: 'broken-image', where: i.page, why: `${i.src} is missing` }));

export const assetWeight = (root) => localImages(root)
  .filter((i) => fs.existsSync(i.file) && /\.(png|jpe?g)$/i.test(i.file)
    && fs.statSync(i.file).size > MAX_BYTES).map((i) => (
    { gate: 'asset-weight', where: i.page,
      why: `${i.src} is over 1 MB as ${path.extname(i.file)}` }));

export function assetDims(root) {
  const out = [];
  for (const i of localImages(root)) {
    if (!fs.existsSync(i.file) || !i.w || !i.h) continue;
    const s = imageSize(fs.readFileSync(i.file));
    if (!s) continue;
    if (s.w < i.w * 2) {
      out.push({ gate: 'asset-dims', where: i.page,
        why: `${i.src} is ${s.w} px for a ${i.w} px slot (needs 2x)` });
    }
    const drift = Math.abs(s.w / s.h - i.w / i.h) / (i.w / i.h);
    if (drift > 0.02) {
      out.push({ gate: 'aspect-ratio', where: i.page,
        why: `${i.src} is drawn at a different ratio from its file` });
    }
  }
  return out;
}

export const ASSET_GATES = [
  { id: 'broken-image', text: 'Every local image exists.',
    run: brokenImage },
  { id: 'asset-weight', text: 'No PNG or JPEG over 1 MB.',
    run: assetWeight },
  { id: 'asset-dims', text: 'Images are 2x their slot and keep their ratio.',
    run: assetDims },
];
