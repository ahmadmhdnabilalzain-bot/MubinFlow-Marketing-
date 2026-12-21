// Ink profiles of two screenshots, to compare a drawn line of text
// with the same words set as real text (numbers only). Each picture is
// read as grey, cut to its ink and summed by column into one grid; the
// two profiles are compared by correlation, which holds where letters
// and gaps fall without asking for the same stroke weight.
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '..', '..', '..');
const sharp = createRequire(path.join(root,
  'packages/asset-pipe/package.json'))('sharp');
const BINS = 160;

export async function profile(file) {
  const { data, info } = await sharp(file).greyscale().raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const bg = data[3 * width + (width >> 1)];
  const cols = new Float64Array(width);
  let x0 = width, x1 = -1, ink = 0;
  // the host's rounded corners are not text: leave a margin
  for (let y = 12; y < height - 12; y++) for (let x = 12; x < width - 12;
    x++) {
    const d = Math.abs(data[y * width + x] - bg);
    if (d < 40) continue;
    cols[x] += d; ink++; x0 = Math.min(x0, x); x1 = Math.max(x1, x);
  }
  const bins = new Float64Array(BINS);
  if (x1 >= x0) for (let i = 0; i < BINS; i++) {
    const from = x0 + Math.floor((i / BINS) * (x1 - x0 + 1));
    const to = x0 + Math.floor(((i + 1) / BINS) * (x1 - x0 + 1));
    for (let x = from; x <= Math.max(from, to - 1); x++) bins[i] += cols[x];
  }
  return { ink, bins, span: x1 >= x0 ? x1 - x0 + 1 : 0 };
}

/** Pearson correlation of two profiles (1 is the same pattern). */
export function correlation(a, b) {
  const n = a.bins.length;
  const ma = a.bins.reduce((s, v) => s + v, 0) / n;
  const mb = b.bins.reduce((s, v) => s + v, 0) / n;
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < n; i++) {
    const p = a.bins[i] - ma, q = b.bins[i] - mb;
    ab += p * q; aa += p * p; bb += q * q;
  }
  return aa && bb ? +(ab / Math.sqrt(aa * bb)).toFixed(3) : 0;
}
