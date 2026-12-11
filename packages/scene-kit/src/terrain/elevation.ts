// Real elevation from open Terrarium tiles: elevation = R*256 + G +
// B/256 - 32768 metres. Tiles are fetched (capped), decoded, mosaicked
// and resampled onto a regular grid over the box.
import { type BBox, metresPerPixel, centre, tileXY, tilesFor } from "./geo";
import { decodePng, type Raster } from "./png";
import { MAX_TILE_FETCH, SOURCES } from "./sources";

export type Fetcher = (url: string) => Promise<Uint8Array>;

export interface HeightGrid {
  cols: number; rows: number; bbox: BBox; zoom: number;
  /** metres, row 0 = north edge, west to east. */
  heights: Float32Array; min: number; max: number;
}

export const terrariumUrl = (z: number, x: number, y: number) =>
  `${SOURCES.terrarium.url}/${z}/${x}/${y}.png`;

export const decodeTerrarium = (r: Raster, i: number): number =>
  (r.data[i * r.channels] ?? 0) * 256 + (r.data[i * r.channels + 1] ?? 0)
  + (r.data[i * r.channels + 2] ?? 0) / 256 - 32768;

/** Zoom whose pixel is about the wanted cell size, lowered to fit. */
export function pickZoom(b: BBox, cellMetres: number): number {
  const lat = centre(b).lat;
  let z = 14;
  while (z > 0 && metresPerPixel(lat, z) < cellMetres * 0.7) z--;
  while (z > 0 && !fits(b, z)) z--;
  return z;
}

const fits = (b: BBox, z: number) => {
  const t = tilesFor(b, z);
  return (t.x1 - t.x0 + 1) * (t.y1 - t.y0 + 1) <= MAX_TILE_FETCH.terrarium;
};

export async function loadTiles(b: BBox, z: number, get: Fetcher) {
  const t = tilesFor(b, z);
  if (!fits(b, z)) throw new Error("elevation: too many tiles for the box");
  const tiles = new Map<string, Raster>();
  const jobs: Promise<void>[] = [];
  for (let x = t.x0; x <= t.x1; x++)
    for (let y = t.y0; y <= t.y1; y++)
      jobs.push(get(terrariumUrl(z, x, y)).then((buf) => {
        tiles.set(`${x}/${y}`, decodePng(buf));
      }));
  await Promise.all(jobs);
  return tiles;
}

function sample(tiles: Map<string, Raster>, tx: number, ty: number) {
  const px = tx * 256 - 0.5, py = ty * 256 - 0.5;
  const x0 = Math.floor(px), y0 = Math.floor(py);
  const at = (x: number, y: number) => {
    const r = tiles.get(`${Math.floor(x / 256)}/${Math.floor(y / 256)}`);
    return r ? decodeTerrarium(r, (y & 255) * 256 + (x & 255)) : NaN;
  };
  const fx = px - x0, fy = py - y0;
  const v = [at(x0, y0), at(x0 + 1, y0), at(x0, y0 + 1), at(x0 + 1, y0 + 1)];
  if (v.some(Number.isNaN)) return v.find((n) => !Number.isNaN(n)) ?? 0;
  return (v[0]! * (1 - fx) + v[1]! * fx) * (1 - fy)
    + (v[2]! * (1 - fx) + v[3]! * fx) * fy;
}

export async function fetchHeightGrid(
  b: BBox, cols: number, rows: number, get: Fetcher, zoom?: number,
): Promise<HeightGrid> {
  const z = zoom ?? pickZoom(b, 30);
  const tiles = await loadTiles(b, z, get);
  const heights = new Float32Array(cols * rows);
  let min = Infinity, max = -Infinity;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const lon = b.west + ((b.east - b.west) * c) / (cols - 1);
      const lat = b.north - ((b.north - b.south) * r) / (rows - 1);
      const [tx, ty] = tileXY({ lon, lat }, z);
      const h = sample(tiles, tx, ty);
      heights[r * cols + c] = h;
      min = Math.min(min, h); max = Math.max(max, h);
    }
  return { cols, rows, bbox: b, zoom: z, heights, min, max };
}

/** Height at a local-frame point by bilinear lookup; clamped to edge. */
export function heightAt(g: HeightGrid, u: number, v: number): number {
  const x = Math.min(Math.max(u, 0), 1) * (g.cols - 1);
  const y = Math.min(Math.max(v, 0), 1) * (g.rows - 1);
  const x0 = Math.min(Math.floor(x), g.cols - 2);
  const y0 = Math.min(Math.floor(y), g.rows - 2);
  const fx = x - x0, fy = y - y0;
  const h = (cx: number, cy: number) => g.heights[cy * g.cols + cx] ?? 0;
  return (h(x0, y0) * (1 - fx) + h(x0 + 1, y0) * fx) * (1 - fy)
    + (h(x0, y0 + 1) * (1 - fx) + h(x0 + 1, y0 + 1) * fx) * fy;
}
