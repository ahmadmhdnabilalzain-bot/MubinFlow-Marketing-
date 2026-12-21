// The page's apple-touch-icon (share-meta, 4sh-93): a 180 px square
// PNG cut from the client's own picture (the order's hero picture, or
// the page's first local picture), written at the site root where
// phones also look for it. Nothing is drawn: no picture, no icon.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const TOUCH_ICON = 'apple-touch-icon.png';
export const TOUCH_PX = 180;
const sharp = createRequire(new URL('../../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

/** The first picture of the page that is a file of the site. */
export function firstLocalPicture(html) {
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const src = /\bsrc="([^"]+)"/i.exec(m[0])?.[1];
    if (src && !/^(?:[a-z]+:)?\/\//i.test(src) && !/^data:/i.test(src)) {
      return src;
    }
  }
  return null;
}

/** Writes `apple-touch-icon.png` into `out`; returns its site-root
 * path, or null when the site holds no picture of the client's. */
export async function makeTouchIcon(out, html, hero) {
  const from = hero ?? firstLocalPicture(html);
  if (!from) return null;
  const file = path.join(out, from.replace(/^\//, ''));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return null;
  try {
    const png = await sharp(file).resize(TOUCH_PX, TOUCH_PX,
      { fit: 'cover' }).png().toBuffer();
    fs.writeFileSync(path.join(out, TOUCH_ICON), png);
    return `/${TOUCH_ICON}`;
  } catch { return null; }
}
