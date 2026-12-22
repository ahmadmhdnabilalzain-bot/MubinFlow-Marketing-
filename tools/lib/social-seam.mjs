// A straight tone step across the whole frame (LEDGER 4zd): the edge of a
// picture that stops short of the frame. Found in the drawn pixels: a row
// where both margins and most of the width change the same way at once.
import { createRequire } from 'node:module';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

const STEP = 4, SHARE = 0.7, MARGIN = 60;

/** The y of the first such step above the bottom band, or 0. */
export async function toneStep(file, band = 180) {
  const { data, info: { width: w, height: h } } = await sharp(file)
    .greyscale().raw().toBuffer({ resolveWithObject: true });
  for (let y = 2; y < h - band; y++) {
    for (const way of [1, -1]) {
      let all = 0, left = 0, right = 0;
      for (let x = 0; x < w; x++) {
        if ((data[y * w + x] - data[(y - 1) * w + x]) * way < STEP) continue;
        all++;
        if (x < MARGIN) left++;
        if (x >= w - MARGIN) right++;
      }
      if (all > SHARE * w && left > 0.9 * MARGIN
        && right > 0.9 * MARGIN) return y;
    }
  }
  return 0;
}
