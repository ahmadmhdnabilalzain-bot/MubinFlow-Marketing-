// A product screen cut to its content, so its headings read at the size
// a page draws it: an app's side margins go, and the header bar that
// spans them goes with them. A screen that fills its width is kept whole.
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const SCAN = 720;
const INK = 10;
const PAD = 0.03;
const WIDE = 0.85;

async function inkOf(file) {
  const { data, info } = await sharp(file).resize({ width: SCAN })
    .grayscale().raw().toBuffer({ resolveWithObject: true });
  const ground = data[Math.floor(info.height / 2) * info.width + 2];
  return { info, on: (x, y) => Math.abs(data[y * info.width + x]
    - ground) > INK };
}

/** The first and last column with ink below the header and left of any
 * floating button. */
function columns({ info, on }) {
  let first = info.width;
  let last = 0;
  for (let y = Math.floor(info.height * 0.2); y < info.height * 0.82; y++) {
    for (let x = 1; x < info.width - 1; x++) {
      if (!on(x, y)) continue;
      first = Math.min(first, x);
      last = Math.max(last, x);
    }
  }
  return [first, last];
}

/** The row under the header: the last one in the top fifth with ink
 * outside the content columns. */
function headerEnd({ info, on }, from, to) {
  let end = 0;
  for (let y = 0; y < info.height * 0.2; y++) {
    for (let x = 0; x < info.width; x++) {
      if ((x < from || x > to) && on(x, y)) {
        end = y + 1;
        break;
      }
    }
  }
  return end;
}

/** The 16:10 box of a screen's content, in its own pixels, or null. */
export async function contentBox(file) {
  const ink = await inkOf(file);
  const { width: W, height: H } = await sharp(file).metadata();
  const [a, b] = columns(ink);
  const from = Math.max(0, a - Math.round(SCAN * PAD));
  const to = Math.min(SCAN - 1, b + Math.round(SCAN * PAD));
  if (b <= a || (to - from) / SCAN > WIDE) return null;
  const k = W / SCAN;
  const left = Math.round(from * k);
  const width = Math.round((to - from) * k);
  // a few rows below the header, so no sliver of it is left
  const end = headerEnd(ink, from, to);
  const top = end ? Math.round((end + 6) * k) : 0;
  return { left, top, width,
    height: Math.min(Math.round(width * 0.625), H - top) };
}

/** `screens` with each of `ids` that has margins replaced by its cut. */
export async function cropScreens(out, screens, ids) {
  const cut = { ...screens };
  for (const id of ids) {
    if (!screens[id]) continue;
    const file = path.join(out, screens[id].src);
    const box = await contentBox(file);
    if (!box) continue;
    const src = screens[id].src.replace(/(\.\w+)$/, '-cut.png');
    await sharp(file).extract(box).png().toFile(path.join(out, src));
    cut[id] = { src, w: box.width, h: box.height };
  }
  return cut;
}
