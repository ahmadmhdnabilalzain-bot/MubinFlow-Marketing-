// The favicon set and web manifest of a built site (W-WEB-FIX-SITE,
// item 3): favicon.ico (16, 32 and 48 px), icon-192, icon-512, a
// maskable icon, the apple-touch-icon and site.webmanifest, all cut from
// the client's own picture. With no picture of the client's, a plain
// monogram of the brand's first letter is drawn in the page's colours.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
export const MANIFEST = 'site.webmanifest';
export const ICON_FILES = ['favicon.ico', 'icon-192.png', 'icon-512.png',
  'icon-maskable.png', 'apple-touch-icon.png', MANIFEST];

/** A .ico holding PNG images (every browser reads it). */
export function icoOf(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let at = head.length;
  pngs.forEach(({ px, buf }, i) => {
    const o = 6 + 16 * i;
    head[o] = px; head[o + 1] = px; head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6); head.writeUInt32LE(buf.length, o + 8);
    head.writeUInt32LE(at, o + 12);
    at += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16)
  .padStart(2, '0')).join('')}`;
export const hexOf = hex;

async function monogram(name, bg, fg) {
  const letter = (name.trim()[0] ?? 'S').toUpperCase()
    .replace(/[<>&"']/g, 'S');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" `
    + `height="512"><rect width="512" height="512" fill="${bg}"/>`
    + `<text x="256" y="350" font-family="sans-serif" font-size="300" `
    + `font-weight="600" text-anchor="middle" fill="${fg}">${letter}`
    + '</text></svg>';
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/** Writes the set into dir; `from`: path of the client's picture or
 * null; `look`: { bg, fg } colours of the page as [r,g,b]. Returns the
 * manifest's text. */
export async function makeIcons(dir, { name, from, look, lang = 'en' }) {
  const bg = hex(look.bg), fg = hex(look.fg);
  const src = from && fs.existsSync(from) && !fs.statSync(from)
    .isDirectory() ? from : null;
  // a picture that cannot be read gives the monogram, not a failed build
  const base = await (src ? sharp(src).resize(512, 512, { fit: 'cover' })
    .png().toBuffer() : Promise.reject(new Error('no picture')))
    .catch(() => monogram(name, bg, fg));
  const at = (n, b) => fs.writeFileSync(path.join(dir, n), b);
  const px = (n) => sharp(base).resize(n, n).png().toBuffer();
  at('icon-512.png', base);
  at('icon-192.png', await px(192));
  if (!fs.existsSync(path.join(dir, 'apple-touch-icon.png'))) {
    at('apple-touch-icon.png', await px(180));
  }
  // maskable: the picture on the page's colour, inside the safe zone
  at('icon-maskable.png', await sharp({ create: { width: 512, height: 512,
    channels: 4, background: bg } }).composite([{ input: await px(360),
    gravity: 'centre' }]).png().toBuffer());
  at('favicon.ico', icoOf(await Promise.all([16, 32, 48].map(async (n) =>
    ({ px: n, buf: await px(n) })))));
  const short = name.length > 12 ? name.split(/\s+/)[0] : name;
  const man = { name, short_name: short, start_url: '/', scope: '/',
    display: 'standalone', lang, dir: 'ltr', background_color: bg,
    theme_color: bg, icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png',
        purpose: 'maskable' }] };
  at(MANIFEST, `${JSON.stringify(man, null, 2)}\n`);
  return man;
}

/** The head tags of the set (root paths, so they hold on any host). */
export const iconTags = (color) => [
  '<link rel="icon" href="/favicon.ico" sizes="48x48">',
  '<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">',
  `<link rel="manifest" href="/${MANIFEST}">`,
  `<meta name="theme-color" content="${color}">`];
