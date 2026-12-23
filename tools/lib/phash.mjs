// A perceptual hash of a picture or a key frame (client memory, owner
// rule 4vc): a 64-bit difference hash. The picture is shrunk to a 9 by
// 8 grey grid and each cell is compared with its right neighbour, so a
// re-crop, re-compression or small colour change keeps nearly the same
// bits, and an unrelated picture differs in about half of them. Free:
// no model, no network.
import { createRequire } from 'node:module';

const W = 9;
const H = 8;
/** Pictures whose hashes differ in this many bits or fewer (of 64) are
 * the same picture for the novelty gate. */
export const PICTURE_DISTANCE = 10;

/** The hash of a grey grid: `gray` is W*H values (row by row). */
export function dhashOfGray(gray) {
  if (!Array.isArray(gray) && !ArrayBuffer.isView(gray)) {
    throw new Error('dhashOfGray: a list of grey values is needed');
  }
  if (gray.length !== W * H) {
    throw new Error(`dhashOfGray: ${W * H} grey values are needed`);
  }
  let bits = 0n;
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W - 1; x += 1) {
      bits = (bits << 1n) | (gray[y * W + x] > gray[y * W + x + 1] ? 1n : 0n);
    }
  }
  return bits.toString(16).padStart(16, '0');
}

/** How many of the 64 bits differ between two hashes. */
export function hamming(a, b) {
  if (!/^[0-9a-f]{16}$/.test(a) || !/^[0-9a-f]{16}$/.test(b)) {
    throw new Error('hamming: two 16-digit hex hashes are needed');
  }
  let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let n = 0;
  while (x > 0n) { n += Number(x & 1n); x >>= 1n; }
  return n;
}

/** The hash of an image file (png, jpeg, webp...) or buffer. sharp is
 * the asset pipeline's own dependency, so it is found from there. */
export async function dhashOfImage(input) {
  const req = createRequire(new URL('../../packages/asset-pipe/package.json',
    import.meta.url));
  const sharp = req('sharp');
  const raw = await sharp(input).greyscale()
    .resize(W, H, { fit: 'fill' }).raw().toBuffer();
  return dhashOfGray(raw);
}
