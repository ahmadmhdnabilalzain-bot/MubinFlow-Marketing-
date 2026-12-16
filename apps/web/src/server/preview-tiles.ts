// The watermarked preview, cut into tiles on the server (LEDGER 4kv): the
// page never receives the whole file, only pieces that the viewer draws
// side by side on a canvas. Cutting is a hindrance, not a lock: the tiles
// can be put back together, and the marks in the preview are the
// protection.
import { createCanvas, loadImage } from "@napi-rs/canvas";

export const TILE_COLS = 4;
export const TILE_ROWS = 3;

export type TileLayout = { width: number; height: number;
  cols: number; rows: number };

/** The size of a preview, from its bytes. */
export async function layoutOf(jpeg: Buffer): Promise<TileLayout> {
  const img = await loadImage(jpeg);
  return { width: img.width, height: img.height,
    cols: TILE_COLS, rows: TILE_ROWS };
}

/** One tile of the preview, as JPEG bytes, or null when out of range. */
export async function tileOf(jpeg: Buffer, index: number):
  Promise<Buffer | null> {
  if (!Number.isInteger(index) || index < 0
    || index >= TILE_COLS * TILE_ROWS) return null;
  const img = await loadImage(jpeg);
  const tw = Math.ceil(img.width / TILE_COLS);
  const th = Math.ceil(img.height / TILE_ROWS);
  const sx = (index % TILE_COLS) * tw;
  const sy = Math.floor(index / TILE_COLS) * th;
  const w = Math.min(tw, img.width - sx);
  const h = Math.min(th, img.height - sy);
  const cv = createCanvas(w, h);
  cv.getContext("2d").drawImage(img, sx, sy, w, h, 0, 0, w, h);
  return cv.toBuffer("image/jpeg", 70);
}
