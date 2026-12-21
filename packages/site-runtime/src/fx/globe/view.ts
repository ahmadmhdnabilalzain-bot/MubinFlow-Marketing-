// The camera of the web globe. It is the studio globe's camera: the
// pinned cities fill the box at `zoom` 1, the camera looks from
// `tilt` degrees south of them, and the globe turns slowly under it.
import { cityOf, ortho, type City, type View } from "./geo";

export interface CameraOptions {
  cities: readonly string[]; zoom: number; tilt: number;
  sway: number; period: number;
}

const mean = (xs: number[]): number =>
  xs.reduce((s, v) => s + v, 0) / Math.max(1, xs.length);

/** The cities a scene names, each once. */
export function sceneCities(ids: readonly string[]): City[] {
  return [...new Set(ids)].map(cityOf);
}

/** The view at `ms` for a box: the globe sways `sway` degrees each
 * way over `period` ms; with `sway` 0 or `ms` 0 it rests. */
export function viewAt(
  o: CameraOptions, box: { w: number; h: number }, ms: number,
): View {
  const cs = sceneCities(o.cities);
  const [lat, lon] = [mean(cs.map((c) => c.lat)), mean(cs.map((c) => c.lon))];
  const turn = o.sway * Math.sin((2 * Math.PI * ms) / Math.max(1, o.period));
  const base: View = { lat: lat - o.tilt, lon: lon + turn, k: 1, cx: 0,
    cy: 0 };
  const pts = cs.map((c) => ortho(base, c.lat, c.lon).p);
  const [xs, ys] = [pts.map((q) => q[0]), pts.map((q) => q[1])];
  const span = Math.max(Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys), 1e-6);
  const k = ((Math.min(box.w, box.h) * 0.62) / span) * o.zoom;
  const mid = ortho(base, lat, lon).p;
  return { ...base, k, cx: box.w / 2 - mid[0] * k,
    cy: box.h / 2 - mid[1] * k };
}
