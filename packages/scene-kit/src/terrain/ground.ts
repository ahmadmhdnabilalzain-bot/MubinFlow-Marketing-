// Our own ground texture, drawn from the vector data and hill-shaded
// from the elevation: no imagery is downloaded for it.
import { type BBox, type Frame, sizeMetres } from "./geo";
import { heightAt, type HeightGrid } from "./elevation";
import { type OsmData, type OsmWay, toLocalPts } from "./osm";
import type { Raster } from "./png";
import { drawLine, fillPolygon, newRaster, type RGB } from "./raster";

const LAND: Record<string, RGB> = { grass: [112, 150, 88],
  park: [112, 150, 88], garden: [112, 150, 88], forest: [74, 112, 70],
  wood: [74, 112, 70], scrub: [150, 150, 100], sand: [226, 205, 160],
  beach: [232, 214, 172], industrial: [170, 168, 166],
  residential: [208, 200, 190], commercial: [200, 192, 186] };
const BASE: RGB = [214, 192, 150];
const WATER: RGB = [58, 118, 160];
const ROAD: Record<string, [number, RGB]> = { motorway: [14, [232, 190, 110]],
  trunk: [12, [236, 200, 128]], primary: [10, [244, 232, 190]],
  secondary: [8, [248, 244, 224]], tertiary: [6, [252, 250, 240]],
  residential: [5, [255, 255, 255]], service: [3, [244, 244, 240]] };

export function landColour(tags: Record<string, string>): RGB {
  const k = tags["landuse"] ?? tags["natural"] ?? tags["leisure"] ?? "";
  return LAND[k] ?? BASE;
}

function shade(g: HeightGrid, b: BBox, u: number, v: number): number {
  const { width, depth } = sizeMetres(b);
  const du = 1 / (g.cols - 1), dv = 1 / (g.rows - 1);
  const dx = (heightAt(g, u + du, v) - heightAt(g, u - du, v))
    / (2 * du * width);
  const dy = (heightAt(g, u, v + dv) - heightAt(g, u, v - dv))
    / (2 * dv * depth);
  // Light from the north-west: slopes facing it are brighter.
  const lit = 0.7 * (dx + dy) / Math.SQRT2;
  return Math.max(0.6, Math.min(1.25, 1 + lit));
}

export function drawGround(
  size: number, g: HeightGrid, f: Frame, d: OsmData,
): Raster {
  const { width, depth } = sizeMetres(g.bbox);
  const px = (p: [number, number]): [number, number] =>
    [(p[0] / width + 0.5) * size, (0.5 - p[1] / depth) * size];
  const r = newRaster(size, size, BASE);
  const poly = (w: OsmWay, c: RGB) =>
    fillPolygon(r, toLocalPts(f, w.pts).map(px), c);
  for (const w of d.land) poly(w, landColour(w.tags));
  for (const w of d.water) poly(w, WATER);
  for (const w of d.roads) {
    const [wd, c] = ROAD[w.tags["highway"] ?? ""] ?? [2, [240, 240, 236]];
    drawLine(r, toLocalPts(f, w.pts).map(px),
      Math.max(1.5, (wd / width) * size), c);
  }
  applyShade(r, g);
  return r;
}

function applyShade(r: Raster, g: HeightGrid) {
  for (let y = 0; y < r.height; y++)
    for (let x = 0; x < r.width; x++) {
      const s = shade(g, g.bbox, x / (r.width - 1), y / (r.height - 1));
      for (let c = 0; c < 3; c++) {
        const i = (y * r.width + x) * 4 + c;
        r.data[i] = Math.min(255, Math.round((r.data[i] ?? 0) * s));
      }
    }
}
