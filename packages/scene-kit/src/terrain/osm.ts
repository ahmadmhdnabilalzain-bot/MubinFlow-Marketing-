// OpenStreetMap vectors through Overpass: building footprints with
// heights, roads, water and land use. Mirrors are tried in turn.
import type { BBox, Frame, LonLat } from "./geo";
import { toLocal } from "./geo";

export const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

export type Poster = (url: string, body: string) => Promise<string>;

export interface OsmWay { id: number; tags: Record<string, string>;
  pts: LonLat[] }
export interface OsmData { buildings: OsmWay[]; roads: OsmWay[];
  water: OsmWay[]; land: OsmWay[] }

export function overpassQuery(b: BBox, timeout = 40): string {
  const bb = `${b.south},${b.west},${b.north},${b.east}`;
  return `[out:json][timeout:${timeout}];(`
    + `way["building"](${bb});way["highway"](${bb});`
    + `way["natural"="water"](${bb});way["waterway"="riverbank"](${bb});`
    + `way["landuse"](${bb});way["leisure"~"park|garden"](${bb});`
    + `way["natural"~"beach|sand|scrub|wood"](${bb}););out geom;`;
}

export const defaultPost: Poster = async (url, body) => {
  const r = await fetch(url, { method: "POST", body: "data="
    + encodeURIComponent(body), headers: { "content-type":
      "application/x-www-form-urlencoded", "user-agent":
      "mubinflow-scene-kit/0.1 (open-data terrain tool)" } });
  if (!r.ok) throw new Error(`overpass ${r.status}`);
  return r.text();
};

export async function queryOverpass(
  b: BBox, post: Poster = defaultPost, mirrors = OVERPASS_MIRRORS,
): Promise<string> {
  const errs: string[] = [];
  for (const m of mirrors) {
    try {
      const text = await post(m, overpassQuery(b));
      if (text.trimStart().startsWith("{")) return text;
      errs.push(`${m}: reply was not JSON`);
    } catch (e) { errs.push(`${m}: ${(e as Error).message}`); }
  }
  throw new Error("osm: every Overpass mirror failed: " + errs.join("; "));
}

interface RawEl { type: string; id: number; tags?: Record<string, string>;
  geometry?: { lat: number; lon: number }[] }

export function parseOverpass(json: string): OsmData {
  const els = (JSON.parse(json) as { elements?: RawEl[] }).elements ?? [];
  const d: OsmData = { buildings: [], roads: [], water: [], land: [] };
  for (const e of els) {
    if (e.type !== "way" || !e.geometry || e.geometry.length < 2) continue;
    const t = e.tags ?? {};
    const w: OsmWay = { id: e.id, tags: t, pts: e.geometry };
    if (t["building"]) d.buildings.push(w);
    else if (t["highway"]) d.roads.push(w);
    else if (t["natural"] === "water" || t["waterway"]) d.water.push(w);
    else d.land.push(w);
  }
  return d;
}

export const toLocalPts = (f: Frame, pts: LonLat[]) =>
  pts.map((p) => toLocal(f, p));
