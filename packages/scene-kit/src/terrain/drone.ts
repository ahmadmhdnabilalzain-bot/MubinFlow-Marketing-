// Drone paths over a place: waypoints that keep clear of the ground
// and the tallest building, smoothed with Catmull-Rom, with the camera
// looking along the path toward a moving target.
import { heightAt, type HeightGrid } from "./elevation";
import { frameFor, sizeMetres, toLocal } from "./geo";
import type { FlightSpec } from "./place-spec";

export type V3 = [number, number, number];
export interface CamKey { frame: number; pos: V3; target: V3 }
export interface DronePath { fps: number; frames: number; keys: CamKey[] }

/** Local metres from the box centre: x east, y north, z up. */
function ground(g: HeightGrid, x: number, y: number, ex: number): number {
  const { width, depth } = sizeMetres(g.bbox);
  return heightAt(g, x / width + 0.5, 0.5 - y / depth) * ex;
}

/** Highest ground within about 400 m: the path flies above ridges. */
function near(g: HeightGrid, x: number, y: number, ex: number): number {
  let m = -Infinity;
  for (const dx of [-400, 0, 400]) for (const dy of [-400, 0, 400])
    m = Math.max(m, ground(g, x + dx, y + dy, ex));
  return m;
}

type W = [number, number, number];

function waypoints(kind: FlightSpec["kind"], r: number, alt: number): W[] {
  const n = kind === "spiral" ? 14 : 12, p: W[] = [];
  if (kind === "orbit" || kind === "spiral")
    for (let i = 0; i <= n; i++) {
      const k = i / n, sp = kind === "spiral";
      const a = k * Math.PI * (sp ? 3 : 2) - Math.PI / 2;
      const rr = sp ? r * (1.25 - k * 0.8) : r;
      p.push([Math.cos(a) * rr, Math.sin(a) * rr,
        sp ? alt * (1.3 - k * 0.7) : alt]);
    }
  else if (kind === "line")
    return [[-r, -r * 0.6, alt], [-r * 0.3, -r * 0.2, alt],
      [r * 0.3, r * 0.2, alt], [r, r * 0.6, alt]];
  else
    return [[-r * 1.5, -r * 1.6, alt * 1.8], [-r, -r * 1.1, alt * 1.4],
      [-r * 0.6, -r * 0.7, alt * 1.1], [-r * 0.25, -r * 0.4, alt * 0.9]];
  return p;
}

function catmull(p: V3[], s: number): V3 {
  const n = p.length - 1, f = Math.min(s * n, n - 1e-9);
  const i = Math.floor(f), u = f - i;
  const P = (k: number) => p[Math.max(0, Math.min(n, k))]!;
  const out: V3 = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const a = P(i - 1)[c]!, b = P(i)[c]!, cc = P(i + 1)[c]!, d = P(i + 2)[c]!;
    out[c] = 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d)
      * u * u + (-a + 3 * b - 3 * cc + d) * u * u * u);
  }
  return out;
}

export function planFlight(g: HeightGrid, f: FlightSpec, ex = 1,
  topOfThings = 0): DronePath {
  const { width: w, depth: dp } = sizeMetres(g.bbox);
  const fr = frameFor(g.bbox);
  const [fx, fy] = f.focus ? toLocal(fr, f.focus) : [0, 0];
  const wp = waypoints(f.kind, Math.min(w, dp) * 0.2, f.altitude);
  const pts: V3[] = wp.map(([x, y, z]) => [x + fx, y + fy,
    Math.max(near(g, x + fx, y + fy, ex) + z, topOfThings + f.clearance)]);
  const frames = Math.round(f.seconds * f.fps);
  const keys: CamKey[] = [];
  for (let i = 0; i < frames; i++) {
    const s = frames === 1 ? 0 : i / (frames - 1);
    const pos = catmull(pts, s);
    pos[2] = Math.max(pos[2], ground(g, pos[0], pos[1], ex) + f.clearance);
    const ahead = catmull(pts, Math.min(1, s + f.lookAhead));
    const fly = f.kind === "line";
    const [tx, ty] = fly ? [ahead[0], ahead[1]] : [fx, fy];
    keys.push({ frame: i + 1, pos, target: [tx, ty, ground(g, tx, ty, ex)] });
  }
  return { fps: f.fps, frames, keys };
}

export function minClearance(path: DronePath, g: HeightGrid, ex = 1) {
  return Math.min(...path.keys.map((k) =>
    k.pos[2] - ground(g, k.pos[0], k.pos[1], ex)));
}
