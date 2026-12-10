// Building footprints: local-metre polygons with a resolved height.
import type { Frame } from "./geo";
import { toLocalPts, type OsmWay } from "./osm";

export interface Footprint {
  id: number; ring: [number, number][]; height: number; minHeight: number;
  heightSource: "height-tag" | "levels" | "default"; kind: string;
  roof: string;
}

export const LEVEL_METRES = 3.2;
export const DEFAULT_HEIGHT = 9;

const num = (s: string | undefined): number | undefined => {
  const n = s === undefined ? NaN : parseFloat(s.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
};

export function resolveHeight(t: Record<string, string>): {
  h: number; src: Footprint["heightSource"] } {
  const h = num(t["height"]);
  if (h !== undefined && h > 0) return { h, src: "height-tag" };
  const l = num(t["building:levels"]);
  if (l !== undefined && l > 0)
    return { h: l * LEVEL_METRES + 1, src: "levels" };
  return { h: DEFAULT_HEIGHT, src: "default" };
}

export function signedArea(r: [number, number][]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i]!, q = r[(i + 1) % r.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

export function centroid(r: [number, number][]): [number, number] {
  const n = r.length;
  return [r.reduce((s, p) => s + p[0], 0) / n,
    r.reduce((s, p) => s + p[1], 0) / n];
}

/** Footprints counter-clockwise, closing point dropped, tiny ones out. */
export function footprints(ways: OsmWay[], f: Frame, minArea = 12) {
  const out: Footprint[] = [];
  for (const w of ways) {
    let ring = toLocalPts(f, w.pts);
    const a = ring[0]!, z = ring[ring.length - 1]!;
    if (a[0] === z[0] && a[1] === z[1]) ring = ring.slice(0, -1);
    if (ring.length < 3) continue;
    const area = signedArea(ring);
    if (Math.abs(area) < minArea) continue;
    if (area < 0) ring.reverse();
    const { h, src } = resolveHeight(w.tags);
    out.push({ id: w.id, ring, height: h, heightSource: src,
      minHeight: num(w.tags["min_height"]) ?? 0,
      kind: w.tags["building"] ?? "yes",
      roof: w.tags["roof:shape"] ?? "flat" });
  }
  return out;
}
