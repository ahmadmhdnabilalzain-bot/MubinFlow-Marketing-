// Proof run: node --import tsx proof.ts <outDir> [--live-osm]
// Real elevation for Jebel Hafeet, Al Ain; a stand-in town in OSM shape
// unless --live-osm is given and Overpass answers.
import { mkdirSync } from "node:fs";
import { placeToFlyover } from "./flyover";
import { standInTown } from "./stand-in";

const out = process.argv[2] ?? "proof-out";
const bbox = { west: 55.72, south: 24.03, east: 55.8, north: 24.1 };
const town = { west: 55.724, south: 24.076, east: 55.748, north: 24.098 };

async function get(u: string): Promise<Uint8Array> {
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${u} -> ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}

mkdirSync(out, { recursive: true });
const live = process.argv.includes("--live-osm");
const res = await placeToFlyover({ name: "hafeet-flyover", bbox,
  cols: 193, rows: 193, exaggeration: 1.3, width: 1280, height: 720,
  flight: { kind: "reveal", altitude: 380, seconds: 6, fps: 12,
    clearance: 60, lookAhead: 0.15, focus: { lon: 55.736, lat: 24.087 } } },
  { fetch: get, ...(live ? {} : { osm: standInTown(town, 3, 7) }) },
  out, { samples: 24 });
console.log(res.video, res.frames.length, res.credits);
