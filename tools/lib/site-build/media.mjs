// The order's made media on the whole-site build: which pages carry it
// (home and the pages the design names, 5bb), the files copied byte for
// byte (the gate knows them by content), each placed under one of the
// page's own sections, and a check that every made medium stands on a
// page and no other medium does.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { designRich, frameRecord, madeMedia, motionFiles }
  from '../rich-media-record.mjs';
import { esc, mount } from './html.mjs';

const sharp = createRequire(new URL('../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const list = (v) => (Array.isArray(v) ? v : []);
// the still beside the frames, named for what it shows
const STILL_NAME = 'product-turning-still.webp';
const VIDEO = /\.(mp4|webm|mov)$/i;

/** What the order made for its site, or null when it made nothing. */
export function siteMedia(order) {
  const rich = designRich(order);
  const frames = frameRecord(order) ? motionFiles(order)[0] : null;
  const files = frames ? [] : motionFiles(order);
  const [desk, phone, still] = files;
  const model = order.productModel?.file;
  const scene = list(rich?.routes).some((r) => r.kind === 'live-3d')
    && /\.glb$/i.test(model ?? '') && fs.existsSync(model) ? model : null;
  if (!files.length && !frames && !scene) return null;
  return { pages: ['home', ...list(rich?.pages)],
    ...(files.length === 3 ? { films: { desk, phone, still } } : {}),
    ...(files.length && files.length !== 3 ? { broken: files } : {}),
    ...(frames ? { frames } : {}), ...(scene ? { scene } : {}) };
}

/** The still's ground (its top corner) and black or white on it. */
async function groundOf(file) {
  const [r, g, b] = await sharp(file).extract({ left: 2, top: 2, width: 1,
    height: 1 }).removeAlpha().raw().toBuffer();
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 140;
  return { ground: `rgb(${r},${g},${b})`, ink: light ? '#000' : '#fff' };
}

const sizeOf = async (file) => {
  const { width: w, height: h } = await sharp(file).metadata();
  return { w, h };
};
// an image says its size, so the page does not jump as it arrives
const picture = (src, size, alt) => `<img loading="lazy" src="/${src}" `
  + `width="${size.w}" height="${size.h}" alt="${esc(alt)}">`;

/** Copies the media into out/assets; { pages, items, files }. */
export async function prepareMedia(out, media) {
  if (!media) return null;
  if (media.broken) throw new Error('website-motion: the film record holds '
    + `${media.broken.length} files, not desk, phone and still`);
  const files = [];
  const take = (from, to = path.basename(from)) => {
    fs.cpSync(from, path.join(out, 'assets', to), { recursive: true });
    files.push(`assets/${to}`);
    return `assets/${to}`;
  };
  const items = [];
  const { films, frames, scene } = media;
  if (films) items.push({ kind: 'film', desk: take(films.desk),
    phone: take(films.phone), still: take(films.still),
    ...await sizeOf(films.still), ...await groundOf(films.still) });
  if (frames) {
    const folder = take(frames);
    for (const f of fs.readdirSync(frames, { recursive: true })) {
      if (fs.statSync(path.join(frames, f)).isFile()) {
        files.push(`${folder}/${f.split(path.sep).join('/')}`);
      }
    }
    items.push({ kind: 'frames', folder,
      still: take(path.join(frames, 'still/desk-0.webp'), STILL_NAME),
      ...await sizeOf(path.join(frames, 'still/desk-0.webp')),
      ...await groundOf(path.join(frames, 'still/desk-0.webp')) });
  }
  if (scene) items.push({ kind: 'scene', url: take(scene) });
  return { pages: media.pages, items, files };
}

const film = (m, alt) => mount('site-film', { desk: m.desk, phone: m.phone,
  still: m.still }, `<video muted playsinline preload="none" controls `
  + `poster="/${m.still}" aria-label="${esc(alt)}">\n<source `
  + `media="(max-width: 767px)" data-src="/${m.phone}" type="video/mp4">\n`
  + `<source data-src="/${m.desk}" type="video/mp4">\n${esc(alt)}</video>`,
'mf-media-host');

const HOSTS = {
  film,
  frames: (m, alt) => mount('scroll-film', { folder: m.folder, alt },
    picture(m.still, m, alt), 'mf-media-host'),
  // the still stands until the model has loaded, and for less motion
  scene: (m, alt, poster) => mount('ktx2-model', { url: m.url },
    picture(poster.src, poster, alt),
    'mf-media-host').replace('"ktx2-model"', '"ktx2-model" data-mf-near'),
};

/** The body's outer sections, each as [start, end]. */
export function sectionsOf(body) {
  const out = [];
  let depth = 0, start = 0;
  for (const m of body.matchAll(/<(\/?)section\b[^>]*>/g)) {
    if (!m[1]) { if (!depth++) start = m.index; }
    else if (!--depth) out.push([start, m.index + m[0].length]);
  }
  return out;
}

/** Words only first, the shortest first: a picture or a long read would
 * cover the medium. */
const weight = (html) => (/<(img|picture)\b/.test(html) ? 1e6 : 0)
  + html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').length;

/** The page's body with each medium under one of its sections: one after
 * the opening where there is one; a section that holds a form is left
 * alone. A page with too few is caught by mediaFaults. */
export function withMedia(body, page, ctx) {
  const media = ctx.media;
  if (!media?.pages.includes(page.key)) return body;
  const all = sectionsOf(body);
  const free = ([a, b]) => !body.slice(a, b).includes('<form');
  const rank = (a, b) => weight(body.slice(...a)) - weight(body.slice(...b));
  const open = [...all.slice(1).filter(free).sort(rank),
    ...all.slice(0, 1).filter(free)];
  const own = media.items.find((m) => m.still);
  const poster = own ? { src: own.still, w: own.w, h: own.h }
    : Object.values(ctx.screens)[0];
  const placed = media.items.slice(0, open.length).map((m, i) => ({
    at: open[i], m })).sort((a, b) => b.at[0] - a.at[0]);
  return placed.reduce((text, { at: [a, b], m }) => `${text.slice(0, a)}<div `
    + `class="mf-media"${m.ink
    ? ` style="color:${m.ink};background:${m.ground}"` : ''}>\n${
      HOSTS[m.kind](m, ctx.brand, poster)}\n<div class="mf-words">\n${
      text.slice(a, b)}\n</div>\n</div>${text.slice(b)}`, body);
}

export const mediaCss = () => fs.readFileSync(new URL('./media.css',
  import.meta.url), 'utf8');

const pagesOf = (out) => fs.readdirSync(out, { recursive: true })
  .filter((f) => /^(en|ar)\/[^/]+\.html$/.test(f.split(path.sep).join('/')))
  .map((f) => ({ file: f.split(path.sep).join('/'),
    key: path.basename(f, '.html') === 'index' ? 'home'
      : path.basename(f, '.html'),
    html: fs.readFileSync(path.join(out, f), 'utf8') }));

/** What a page must hold for each medium of the order. */
const wanted = ({ films, frames, scene }) => [
  ...(films ? Object.values(films).map((f) => path.basename(f)) : []),
  ...(frames ? [`assets/${path.basename(frames)}`] : []),
  ...(scene ? [path.basename(scene)] : [])];

/** Films, frame sets and models a page names that the order never made. */
function foreign(html, order) {
  const own = new Set([...madeMedia(order).values()].map((m) => path
    .basename(m.file)).concat(motionFiles(order).map((f) => path.basename(f)),
    path.basename(order.productModel?.file ?? '')));
  const films = [...html.matchAll(/(?:data-src|src)="([^"]+)"/g)]
    .map((m) => m[1]).filter((u) => VIDEO.test(u) || /\.glb$/i.test(u));
  const given = [...html.matchAll(/"(?:folder|url)":"([^"]+)"/g)]
    .map((m) => m[1]).filter((u) => u.includes('assets/'));
  return [...films, ...given].map((u) => path.posix.basename(u
    .replace(/\/$/, ''))).filter((n) => !own.has(n));
}

/** Why the built folder's media differ from the order's; [] when none. */
export function mediaFaults(out, media, order) {
  const pages = pagesOf(out);
  const faults = pages.flatMap((p) => foreign(p.html, order)
    .map((n) => `${p.file}: names ${n}, a medium this order did not make`));
  if (media) {
    const carry = pages.filter((p) => media.pages.includes(p.key));
    for (const name of wanted(media)) {
      const lack = carry.filter((p) => !p.html.includes(name));
      if (lack.length === carry.length) faults.push(`website-build: ${name} `
        + 'was made and approved and is on no page');
      else faults.push(...lack.map((p) => `website-build: ${p.file} lacks `
        + name));
    }
  }
  return [...new Set(faults)];
}
