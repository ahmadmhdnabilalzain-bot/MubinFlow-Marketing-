// Pictures of a built site (W-WEB-FIX-SITE, item 6): each PNG or JPEG
// the page shows becomes a <picture> with AVIF and WebP sources (srcset
// and sizes) and the original file as the fallback <img>. The picture
// that paints first (the largest above the fold, of any format)
// carries fetchpriority=high; only pictures below the fold, and outside a block
// that reads its picture, load lazily. Files are named by their hash.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
export const IMG_DIR = 'img';
const WIDTHS = [480, 960, 1440];
const RASTER = /\.(png|jpe?g)$/i;
const IMG = /<img\b[^>]*>/gi;
const get = (tag, n) => new RegExp(`\\s${n}\\s*=\\s*("([^"]*)"|'([^']*)')`,
  'i').exec(tag)?.slice(2, 4).find((x) => x !== undefined);
const strip = (tag, names) => tag.replace(new RegExp(`\\s(${names.join('|')
  })(\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+))?`, 'gi'), '');

/** One picture's variants written; { avif, webp } srcset strings. */
async function variants(dir, src) {
  const file = path.join(dir, src.replace(/^\//, ''));
  const buf = fs.readFileSync(file);
  const meta = await sharp(buf).metadata();
  const hash = crypto.createHash('sha256').update(buf).digest('hex')
    .slice(0, 8);
  const base = path.basename(src).replace(/\.\w+$/, '');
  const ws = [...new Set(WIDTHS.filter((w) => w < meta.width)
    .concat(meta.width))];
  fs.mkdirSync(path.join(dir, IMG_DIR), { recursive: true });
  const out = { avif: [], webp: [], width: meta.width,
    height: meta.height };
  for (const fmt of ['avif', 'webp']) {
    for (const w of ws) {
      const name = `${base}.${hash}-${w}.${fmt}`;
      const to = path.join(dir, IMG_DIR, name);
      if (!fs.existsSync(to)) {
        await sharp(buf).resize({ width: w })[fmt](fmt === 'avif'
          ? { quality: 55, effort: 4 } : { quality: 78 }).toFile(to);
      }
      out[fmt].push(`/${IMG_DIR}/${name} ${w}w`);
    }
  }
  return out;
}

/** The sizes attribute: the width the picture is shown at, at most. A
 * page that knows its layout says so in `data-sizes`. */
const sizesOf = (tag) => {
  const stated = get(tag, 'data-sizes');
  if (stated) return stated;
  const w = Number(get(tag, 'width'));
  return w > 0 ? `(max-width: ${w}px) 100vw, ${w}px` : '100vw';
};

/** Rewrites the page's pictures. `seen`: by the img's src, { top,
 * fold, area, mount } measured in the browser (the least top and the
 * greatest area over the widths read). */
export async function optimisePictures(dir, html, seen = {}) {
  const rows = [];
  let last = 0;
  for (const m of html.matchAll(IMG)) {
    const src = get(m[0], 'src');
    // an <img> already in a <picture> was done before
    const before = html.slice(Math.max(0, m.index - 12), m.index);
    if (!src || !RASTER.test(src) || /^(?:[a-z]+:)?\/\//i.test(src)
      || /<picture[^>]*>\s*$/i.test(before) || /<\/source>|<source[^>]*>\s*$/i
        .test(before)) continue;
    if (!fs.existsSync(path.join(dir, src.replace(/^\//, '')))) continue;
    rows.push({ at: m.index, tag: m[0], src });
  }
  const first = firstPainted(html, seen);
  const rank = rows.find((r) => r.src === first);
  let out = '';
  for (const r of rows) {
    const v = await variants(dir, r.src);
    const s = seen[r.src] ?? { top: 0, fold: 900, mount: false };
    const high = rank === r;
    const sizes = sizesOf(r.tag);
    let tag = strip(r.tag, ['loading', 'fetchpriority', 'decoding', 'sizes',
      'srcset', 'data-sizes']).replace(/\s*\/?>$/, '');
    if (!get(tag, 'width') && !get(tag, 'height')) tag += ` width="${
      v.width}" height="${v.height}"`;
    tag += ` sizes="${sizes}"`;
    if (high) tag += ' fetchpriority="high" decoding="async"';
    else if (laterCopy(rows, r) || (s.top >= s.fold
      // inside a block it stays lazy where the page asked for it
      && (!s.mount || get(r.tag, 'loading') === 'lazy'))) tag
      += ' loading="lazy" '
      + 'decoding="async"';
    else tag += ' decoding="async"';
    const pic = `<picture><source type="image/avif" srcset="${v.avif
      .join(', ')}" sizes="${sizes}"><source type="image/webp" srcset="${
      v.webp.join(', ')}" sizes="${sizes}">${tag}></picture>`;
    out += html.slice(last, r.at) + pic;
    last = r.at + r.tag.length;
  }
  out += html.slice(last);
  // a WebP, AVIF or SVG is not re-encoded, but it can still be the
  // picture that paints first: it carries the priority then
  return first && !rank ? prioritise(out, first) : out;
}

// the page is measured by src, so a picture shown again further down
// has no place of its own: where the page asked for it lazy, it stays so
const laterCopy = (rows, r) => get(r.tag, 'loading') === 'lazy'
  && rows.find((x) => x.src === r.src) !== r;

/** The src of the largest picture above the fold, of any format. */
function firstPainted(html, seen) {
  return [...html.matchAll(IMG)].map((m) => get(m[0], 'src'))
    .filter((src) => src && !seen[src]?.mount
      && seen[src]?.top < seen[src]?.fold)
    .sort((a, b) => seen[b].area - seen[a].area)[0];
}

const prioritise = (html, src) => {
  let done = false;
  return html.replace(IMG, (tag) => {
    if (done || get(tag, 'src') !== src) return tag;
    done = true;
    return `${strip(tag, ['loading', 'fetchpriority']).replace(
      /\s*\/?>$/, '')} fetchpriority="high">`;
  });
};
