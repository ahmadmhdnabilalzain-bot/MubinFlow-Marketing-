// One rule for a crop's edges: what it shows stands inside the same margin
// on all four sides, on the screen's own ground. The crop it is given ends
// between lines already (rows.mjs, or a phone twin filed on a whole card).
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
export const MARGIN = 0.05;
// card borders on app screens are faint: a small step is ink
const INK = 2;

/** `file` trimmed to what it shows, then given the margin, into `out`. */
export async function framed(file, out) {
  const { data } = await sharp(file).removeAlpha()
    .extract({ left: 1, top: 1, width: 1, height: 1 }).raw()
    .toBuffer({ resolveWithObject: true });
  const ground = { r: data[0], g: data[1], b: data[2] };
  const cut = await sharp(file).removeAlpha()
    .trim({ background: ground, threshold: INK }).png()
    .toBuffer({ resolveWithObject: true });
  const pad = Math.round(cut.info.width * MARGIN);
  const info = await sharp(cut.data).extend({ top: pad, bottom: pad,
    left: pad, right: pad, background: ground }).png().toFile(out);
  return { w: info.width, h: info.height };
}
