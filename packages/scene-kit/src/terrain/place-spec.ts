// The place spec: what the owner or an agent writes to ask for a place.
import {
  CLASSES, MAKER_FPS, rateFault,
} from '../../../../tools/lib/frame-rate.mjs';
import { filmSizeProblem } from "../../../../org/film-sizes.mjs";
import { type BBox, validateBBox } from "./geo";

export type FlightKind = "orbit" | "line" | "spiral" | "reveal";

export interface FlightSpec {
  kind: FlightKind; altitude: number; seconds: number; fps: number;
  /** Metres above the highest point or building the path may not dip. */
  clearance: number; lookAhead: number;
  /** Point the path is built around; the box centre when absent. */
  focus?: { lon: number; lat: number };
}
/** "user": an image the user owns, cut exactly to the box (north up). */
export interface ImagerySpec {
  kind: "drawn" | "user"; path?: string; licence?: string;
}
export interface PlaceSpec {
  name: string; bbox: BBox; cols: number; rows: number;
  exaggeration: number; buildings: boolean; imagery: ImagerySpec;
  flight: FlightSpec; width: number; height: number;
}
export type PlaceInput = Partial<Omit<PlaceSpec, "bbox" | "flight"
  | "imagery">> & { bbox: BBox; flight?: Partial<FlightSpec>;
  imagery?: ImagerySpec };

const KINDS: FlightKind[] = ["orbit", "line", "spiral", "reveal"];

function int(n: number, lo: number, hi: number, what: string): number {
  if (!Number.isInteger(n) || n < lo || n > hi)
    throw new Error(`place: ${what} must be a whole number ${lo}-${hi}`);
  return n;
}

export function validatePlace(i: PlaceInput): PlaceSpec {
  const bbox = validateBBox(i.bbox);
  const f = { kind: "reveal" as FlightKind, altitude: 220, seconds: 8,
    fps: CLASSES.animation.deliver,
    clearance: 40, lookAhead: 0.15, ...i.flight };
  if (!KINDS.includes(f.kind)) throw new Error("place: unknown flight kind");
  if (!(f.altitude > 20 && f.altitude < 5000))
    throw new Error("place: altitude must be 20-5000 m");
  if (!(f.seconds >= 2 && f.seconds <= 60))
    throw new Error("place: flight seconds must be 2-60");
  if (!(f.fps >= MAKER_FPS.min && f.fps <= MAKER_FPS.max))
    throw new Error("place: " + rateFault("animation", f.fps));
  const im = i.imagery ?? { kind: "drawn" as const };
  if (im.kind === "user" && !(im.path && im.licence))
    throw new Error("place: user imagery needs a path and a licence text");
  const width = int(i.width ?? 1280, 160, 3840, "width");
  const height = int(i.height ?? 720, 90, 2160, "height");
  const big = filmSizeProblem(width, height);
  if (big) throw new Error(`place: ${big}`);
  return { name: (i.name ?? "place").trim() || "place", bbox,
    cols: int(i.cols ?? 129, 17, 513, "cols"),
    rows: int(i.rows ?? 129, 17, 513, "rows"),
    exaggeration: i.exaggeration ?? 1, buildings: i.buildings ?? true,
    imagery: im, flight: f, width, height };
}
