// Test stand-ins: a fake tile server whose elevation is a known
// function of position, so decoded grids can be checked exactly.
import { type BBox, tileLonLat } from "./geo";
import { encodePng } from "./png";

/** Smooth hill: 0 m at the edges of lon/lat 55-56 x 24-25, peak 800 m. */
export const hill = (lon: number, lat: number): number =>
  800 * Math.max(0, Math.sin(Math.PI * (lon - 55)))
  * Math.max(0, Math.sin(Math.PI * (lat - 24)));

export function terrariumTile(z: number, x: number, y: number): Buffer {
  const px = new Uint8Array(256 * 256 * 3);
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      const p = tileLonLat(x + (i + 0.5) / 256, y + (j + 0.5) / 256, z);
      const v = Math.round((hill(p.lon, p.lat) + 32768) * 256);
      px.set([(v >> 16) & 255, (v >> 8) & 255, v & 255], (j * 256 + i) * 3);
    }
  return encodePng({ width: 256, height: 256, channels: 3, data: px });
}

export const fakeFetch = (log: string[] = []) =>
  async (url: string): Promise<Uint8Array> => {
    log.push(url);
    const m = /\/(\d+)\/(\d+)\/(\d+)\.png$/.exec(url);
    if (!m) throw new Error("fake: bad url " + url);
    return terrariumTile(+m[1]!, +m[2]!, +m[3]!);
  };

export const BOX: BBox = { west: 55.4, south: 24.4, east: 55.6, north: 24.6 };

export const OVERPASS_JSON = JSON.stringify({ elements: [
  { type: "way", id: 1, tags: { building: "yes", height: "42.5" },
    geometry: [{ lat: 24.5, lon: 55.5 }, { lat: 24.5, lon: 55.501 },
      { lat: 24.501, lon: 55.501 }, { lat: 24.501, lon: 55.5 },
      { lat: 24.5, lon: 55.5 }] },
  { type: "way", id: 2, tags: { building: "apartments",
    "building:levels": "10" },
  geometry: [{ lat: 24.51, lon: 55.5 }, { lat: 24.5101, lon: 55.5 },
    { lat: 24.5101, lon: 55.5001 }, { lat: 24.51, lon: 55.5001 }] },
  { type: "way", id: 3, tags: { building: "shed" },
    geometry: [{ lat: 24.52, lon: 55.5 }, { lat: 24.52, lon: 55.50001 },
      { lat: 24.52001, lon: 55.50001 }] },
  { type: "way", id: 4, tags: { highway: "primary" },
    geometry: [{ lat: 24.5, lon: 55.45 }, { lat: 24.5, lon: 55.55 }] },
  { type: "way", id: 5, tags: { natural: "water" },
    geometry: [{ lat: 24.45, lon: 55.45 }, { lat: 24.45, lon: 55.46 },
      { lat: 24.46, lon: 55.46 }] },
  { type: "node", id: 6 }] });
