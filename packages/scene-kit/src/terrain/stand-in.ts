// A seeded stand-in town in OSM shape: blocks, roads and a pond. Used
// by tests and when the live map servers cannot be reached; a scene
// built from it says so in its notes.
import type { BBox } from "./geo";
import type { OsmData, OsmWay } from "./osm";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

export function standInTown(b: BBox, seed = 7, blocks = 6): OsmData {
  const r = rng(seed), d: OsmData = { buildings: [], roads: [], water: [],
    land: [] };
  const lon = (u: number) => b.west + (b.east - b.west) * u;
  const lat = (v: number) => b.south + (b.north - b.south) * v;
  let id = 1;
  const way = (tags: Record<string, string>, uv: [number, number][]):
    OsmWay => ({ id: id++, tags, pts: uv.map(([u, v]) =>
      ({ lon: lon(u), lat: lat(v) })) });
  for (let i = 0; i <= blocks; i++) {
    const t = 0.2 + (0.6 * i) / blocks;
    d.roads.push(way({ highway: "residential" }, [[0.2, t], [0.8, t]]));
    d.roads.push(way({ highway: "residential" }, [[t, 0.2], [t, 0.8]]));
  }
  d.roads.push(way({ highway: "primary" }, [[0.05, 0.5], [0.95, 0.5]]));
  const cell = 0.6 / blocks, pad = cell * 0.18;
  for (let i = 0; i < blocks; i++)
    for (let j = 0; j < blocks; j++) {
      const u0 = 0.2 + i * cell + pad, v0 = 0.2 + j * cell + pad;
      const u1 = u0 + cell - 2 * pad, v1 = v0 + cell - 2 * pad;
      const tags: Record<string, string> = { building: "yes" };
      const k = r();
      if (k < 0.3) tags["building:levels"] = String(3 + Math.floor(r() * 12));
      else if (k < 0.5) tags["height"] = (10 + r() * 60).toFixed(0);
      d.buildings.push(way(tags,
        [[u0, v0], [u1, v0], [u1, v1], [u0, v1], [u0, v0]]));
    }
  d.water.push(way({ natural: "water" }, [[0.82, 0.1], [0.95, 0.1],
    [0.95, 0.22], [0.82, 0.22], [0.82, 0.1]]));
  d.land.push(way({ leisure: "park" }, [[0.05, 0.62], [0.17, 0.62],
    [0.17, 0.9], [0.05, 0.9], [0.05, 0.62]]));
  return d;
}
