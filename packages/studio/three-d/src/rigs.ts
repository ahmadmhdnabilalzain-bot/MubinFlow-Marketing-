// Lighting rigs by name: calibrated sets of area lights and
// environment panels around a target. Every light follows the same
// unit as an explicit light: `intensity` is what a white card facing
// it reads in linear light. Distances scale with `scale`.
import type { Light, Shot } from "./schema";
import type { Panel } from "./studio-lights";

type V3 = [number, number, number];
type Rig = NonNullable<Shot["lighting"]>;

const area = (at: V3, tg: V3, intensity: number, size: number,
  color: string, sizeY?: number): Light => ({ kind: "area", position: at,
  target: tg, color, intensity, size, ...(sizeY ? { sizeY } : {}),
  castShadow: true });

function panel(position: V3, size: [number, number], radiance: number,
  color = "#ffffff"): Panel {
  return { position, size, radiance, color };
}

type Maker = (at: (x: number, y: number, z: number) => V3, tg: V3,
  k: number) => { lights: Light[]; panels: Panel[] };

const RIGS: Record<Rig["rig"], Maker> = {
  // Soft key from the left, cool fill from the right at a fifth of the
  // key, a rim from behind to separate the subject from the set.
  softbox: (at, tg, k) => ({
    lights: [area(at(-1, 0.95, 0.9), tg, 2.2 * k, 32, "#fff1dd"),
      area(at(0.95, 0.35, 0.85), tg, 0.45 * k, 44, "#e4ecff"),
      area(at(0.7, 0.55, -1.05), tg, 1.8 * k, 12, "#dfeaff")],
    panels: [panel([0, 130, 0], [110, 110], 1.2 * k),
      panel([-120, 70, 30], [70, 130], 0.8 * k, "#fff2e0")] }),
  // Two narrow strips behind the subject draw its edges; almost no
  // front light, so the subject is mostly a dark shape with bright rims.
  darkEdge: (at, tg, k) => ({
    lights: [area(at(-1.05, 0.45, -0.75), tg, 3.6 * k, 5, "#e6efff", 46),
      area(at(1.05, 0.4, -0.75), tg, 3.0 * k, 5, "#ffe8d0", 46),
      area(at(0, 0.8, 0.9), tg, 0.14 * k, 40, "#ffffff")],
    panels: [panel([-90, 50, -70], [8, 110], 5 * k, "#e6efff"),
      panel([90, 45, -70], [8, 110], 4 * k, "#ffe8d0")] }),
  // Bright, even, shadows open: a large overhead box and two wide fills.
  highKey: (at, tg, k) => ({
    lights: [area(at(0, 1.25, 0.5), tg, 1.9 * k, 70, "#ffffff"),
      area(at(-1, 0.5, 0.8), tg, 1.2 * k, 60, "#fff6ea"),
      area(at(1, 0.5, 0.8), tg, 1.0 * k, 60, "#f0f5ff")],
    panels: [panel([0, 130, 0], [160, 160], 2.4 * k),
      panel([0, 40, 140], [220, 90], 1.4 * k)] }),
  // One light almost overhead, slightly forward, a faint fill.
  top: (at, tg, k) => ({
    lights: [area(at(0.12, 1.45, 0.3), tg, 2.8 * k, 38, "#fff4e4"),
      area(at(0, 0.3, 1.1), tg, 0.2 * k, 60, "#ffffff")],
    panels: [panel([0, 130, 0], [100, 100], 1.6 * k)] }),
};

export function rigFor(r: Rig): { lights: Light[]; panels: Panel[] } {
  const d = 45 * r.scale;
  const at = (x: number, y: number, z: number): V3 =>
    [r.target[0] + x * d, r.target[1] + y * d, r.target[2] + z * d];
  return RIGS[r.rig](at, r.target, r.intensity);
}
