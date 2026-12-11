// Geography basics: bounding boxes, tile maths and a local metric frame.
export interface BBox { west: number; south: number; east: number;
  north: number }
export interface LonLat { lon: number; lat: number }
export interface Frame { origin: LonLat; mPerLon: number; mPerLat: number }

const R = 6378137;
const rad = (d: number) => (d * Math.PI) / 180;

export function validateBBox(b: BBox, maxKm = 30): BBox {
  const ok = [b.west, b.south, b.east, b.north].every(Number.isFinite);
  if (!ok) throw new Error("bbox: every edge must be a number");
  if (b.west >= b.east || b.south >= b.north)
    throw new Error("bbox: west < east and south < north required");
  if (b.west < -180 || b.east > 180 || b.south < -85 || b.north > 85)
    throw new Error("bbox: outside the world");
  const f = frameFor(b);
  const w = (b.east - b.west) * f.mPerLon / 1000;
  const h = (b.north - b.south) * f.mPerLat / 1000;
  if (Math.max(w, h) > maxKm)
    throw new Error(`bbox: ${w.toFixed(1)} x ${h.toFixed(1)} km is over `
      + `${maxKm} km; split the place`);
  return b;
}

export const centre = (b: BBox): LonLat =>
  ({ lon: (b.west + b.east) / 2, lat: (b.south + b.north) / 2 });

/** Local equirectangular frame centred on the box: metres east/north. */
export function frameFor(b: BBox): Frame {
  const o = centre(b);
  return { origin: o, mPerLat: rad(1) * R,
    mPerLon: rad(1) * R * Math.cos(rad(o.lat)) };
}

export function toLocal(f: Frame, p: LonLat): [number, number] {
  return [(p.lon - f.origin.lon) * f.mPerLon,
    (p.lat - f.origin.lat) * f.mPerLat];
}

export function fromLocal(f: Frame, x: number, y: number): LonLat {
  return { lon: f.origin.lon + x / f.mPerLon,
    lat: f.origin.lat + y / f.mPerLat };
}

export function sizeMetres(b: BBox): { width: number; depth: number } {
  const f = frameFor(b);
  return { width: (b.east - b.west) * f.mPerLon,
    depth: (b.north - b.south) * f.mPerLat };
}

/** Web-mercator tile fraction (x right, y down) at a zoom. */
export function tileXY(p: LonLat, z: number): [number, number] {
  const n = 2 ** z;
  const s = Math.sin(rad(Math.max(-85.05, Math.min(85.05, p.lat))));
  return [((p.lon + 180) / 360) * n,
    (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
}

export function tileLonLat(x: number, y: number, z: number): LonLat {
  const n = 2 ** z;
  const t = Math.PI * (1 - (2 * y) / n);
  return { lon: (x / n) * 360 - 180,
    lat: (Math.atan(Math.sinh(t)) * 180) / Math.PI };
}

/** Whole tiles covering the box at a zoom. */
export function tilesFor(b: BBox, z: number) {
  const [x0, y0] = tileXY({ lon: b.west, lat: b.north }, z);
  const [x1, y1] = tileXY({ lon: b.east, lat: b.south }, z);
  const max = 2 ** z - 1;
  return { x0: Math.max(0, Math.floor(x0)), x1: Math.min(max, Math.floor(x1)),
    y0: Math.max(0, Math.floor(y0)), y1: Math.min(max, Math.floor(y1)) };
}

/** Ground metres covered by one 256 px tile pixel at a latitude. */
export const metresPerPixel = (lat: number, z: number) =>
  (2 * Math.PI * R * Math.cos(rad(lat))) / (256 * 2 ** z);
