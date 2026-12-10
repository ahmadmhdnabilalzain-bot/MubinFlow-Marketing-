// Place spec to scene: the one JSON the Blender script draws.
import { drawGround } from "./ground";
import { fetchHeightGrid, type Fetcher, heightAt, type HeightGrid }
  from "./elevation";
import { footprints, type Footprint, centroid } from "./footprints";
import { frameFor, sizeMetres, type BBox } from "./geo";
import { parseOverpass, queryOverpass, type OsmData, type Poster,
  defaultPost, toLocalPts } from "./osm";
import { planFlight, type DronePath } from "./drone";
import { type PlaceInput, type PlaceSpec, validatePlace } from "./place-spec";
import { encodePng } from "./png";
import { type Credit, creditsFor, type SourceId } from "./sources";

export interface SceneBuilding extends Footprint { base: number }
export interface PlaceScene {
  version: 1; name: string; bbox: BBox; origin: { lon: number; lat: number };
  metres: { width: number; depth: number }; exaggeration: number;
  grid: { cols: number; rows: number; min: number; max: number;
    heights: number[] };
  buildings: SceneBuilding[]; roads: { class: string;
    pts: [number, number][] }[];
  flight: DronePath; render: { width: number; height: number; fps: number };
  texture: string; credits: Credit[]; notes: string[];
}
export interface BuildDeps { fetch: Fetcher; post?: Poster;
  osm?: OsmData; textureOut: string }
export interface BuildResult { scene: PlaceScene; texturePng: Buffer }

/** Buildings sink a little so no gap shows on a slope. */
const SINK = -3;
const round1 = (n: number) => Math.round(n * 10) / 10;

function place(fp: Footprint, g: HeightGrid, w: number, d: number) {
  const ring = fp.ring;
  const low = Math.min(...ring.map(([x, y]) =>
    heightAt(g, x / w + 0.5, 0.5 - y / d)));
  const c = centroid(ring);
  return { ...fp, base: round1(SINK + Math.min(low,
    heightAt(g, c[0] / w + 0.5, 0.5 - c[1] / d))) };
}

const textureFor = (s: PlaceSpec, d: BuildDeps): string =>
  s.imagery.kind === "user" && s.imagery.path ? s.imagery.path : d.textureOut;

async function loadOsm(spec: PlaceSpec, deps: BuildDeps): Promise<OsmData> {
  if (deps.osm) return deps.osm;
  return parseOverpass(await queryOverpass(spec.bbox,
    deps.post ?? defaultPost));
}

export async function buildPlace(input: PlaceInput, deps: BuildDeps):
  Promise<BuildResult & { spec: PlaceSpec }> {
  const spec = validatePlace(input);
  const used: SourceId[] = ["terrarium"];
  const grid = await fetchHeightGrid(spec.bbox, spec.cols, spec.rows,
    deps.fetch);
  const frame = frameFor(spec.bbox);
  const { width, depth } = sizeMetres(spec.bbox);
  const wantMap = spec.buildings || spec.imagery.kind === "drawn";
  const osm = wantMap ? await loadOsm(spec, deps)
    : { buildings: [], roads: [], water: [], land: [] };
  if (wantMap) used.push("osm-vector");
  const blds = (spec.buildings ? footprints(osm.buildings, frame) : [])
    .map((f) => place(f, grid, width, depth));
  const notes = blds.some((b) => b.heightSource === "default")
    ? ["Some building heights are estimates (OSM has no height)."] : [];
  const top = Math.max(0, ...blds.map((b) => b.base + b.height));
  const flight = planFlight(grid, spec.flight, spec.exaggeration,
    top * spec.exaggeration);
  if (spec.imagery.kind === "user") used.push("user-imagery");
  return { spec, texturePng: encodePng(drawGround(1024, grid, frame, osm)),
    scene: { version: 1, name: spec.name, bbox: spec.bbox,
      origin: frame.origin, metres: { width, depth },
      exaggeration: spec.exaggeration,
      grid: { cols: grid.cols, rows: grid.rows, min: grid.min,
        max: grid.max, heights: Array.from(grid.heights, round1) },
      buildings: blds, roads: osm.roads.map((r) => ({
        class: r.tags["highway"] ?? "road",
        pts: toLocalPts(frame, r.pts) })),
      flight, render: { width: spec.width, height: spec.height,
        fps: spec.flight.fps }, texture: textureFor(spec, deps),
      credits: creditsFor(used, spec.imagery.licence),
      notes } };
}
