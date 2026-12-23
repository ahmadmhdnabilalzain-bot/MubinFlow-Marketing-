// No screen is shown mostly empty: a capture's empty foot is cut away, so
// the screen stands as a card at its real height, and a screen with more
// than a fifth of it empty in one piece stops the build.
import { createRequire } from 'node:module';

const sharp = createRequire(new URL(
  '../../../../packages/asset-pipe/package.json', import.meta.url))('sharp');

export const MOST_EMPTY = 0.2;
const SCAN = 200; // columns read per row
const FLAT = 8; // a row no more varied than this shows nothing
const FOOT = 0.04; // space left under the last thing, of the width

/** Which rows of the picture show nothing, top to bottom. */
async function flatRows(file) {
  const { data, info } = await sharp(file).greyscale()
    .resize({ width: SCAN }).raw().toBuffer({ resolveWithObject: true });
  return Array.from({ length: info.height }, (_, y) => {
    const row = data.subarray(y * info.width, (y + 1) * info.width);
    return Math.max(...row) - Math.min(...row) <= FLAT;
  });
}

const longest = (rows) => rows.reduce(([run, most], flat) => {
  const now = flat ? run + 1 : 0;
  return [now, Math.max(most, now)];
}, [0, 0])[1];

/** { keep: the share of the height worth showing, empty: the largest
 * empty share of what is shown }. */
export async function emptiness(file) {
  const rows = await flatRows(file);
  const end = rows.lastIndexOf(false) + 1;
  const kept = Math.min(rows.length, end + Math.round(FOOT * SCAN));
  return { keep: end ? kept / rows.length : 1,
    empty: end ? longest(rows.slice(0, kept)) / kept : 1 };
}
