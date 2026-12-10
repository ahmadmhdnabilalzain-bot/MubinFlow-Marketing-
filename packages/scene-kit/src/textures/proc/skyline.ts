// A seeded city skyline for backgrounds: rows of towers that step
// back from the camera, some with setbacks and a spire, most plain
// glass boxes, a few low blocks. Made for far shots, not walk-ins.
import { addBox, newMesh, WORLD, type Frame, type Mesh } from "./mesh";
import type { Palette } from "./obj";
import { makeRng } from "./rng";

export type SkylineOptions = {
  seed: number | string;
  towers?: number;
  /** Rows of towers going back from the camera (1 to 5). */
  rows?: number;
  /** Width of the whole skyline in metres. */
  width?: number;
  /** Tallest tower, metres. */
  maxHeight?: number;
  /** One landmark tower, tapered, with a spire. */
  landmark?: boolean;
};

export const SKYLINE_PALETTE: Palette = {
  glass: { color: [0.35, 0.5, 0.62], metallic: 0.8, rough: 0.15 },
  stone: { color: [0.78, 0.7, 0.58], rough: 0.8 },
  steel: { color: [0.7, 0.72, 0.75], metallic: 0.9, rough: 0.3 },
  window: { color: [1, 0.85, 0.55], emit: 3 },
};

const up = (x: number, z: number): Frame =>
  ({ ...WORLD, o: [x, 0, z], y: [0, 0, 1], z: [0, 1, 0],
    x: [1, 0, 0] });

function tower(m: Mesh, x: number, z: number, w: number, d: number,
  h: number, mat: string, steps: number): void {
  let base = 0, ww = w, dd = d;
  for (let i = 0; i < steps; i++) {
    const seg = i === steps - 1 ? h - base : (h - base) * 0.55;
    const f = up(x, z);
    f.o = [x, base, z];
    addBox(m, f, ww, dd, seg, mat, i === steps - 1 ? 0.98 : 1);
    base += seg; ww *= 0.75; dd *= 0.75;
  }
}

export function makeSkyline(o: SkylineOptions): Mesh {
  const r = makeRng(o.seed), m = newMesh();
  const rows = Math.min(5, Math.max(1, o.rows ?? 3));
  const n = Math.max(1, o.towers ?? 36), width = o.width ?? 400;
  const hMax = o.maxHeight ?? 220;
  for (let i = 0; i < n; i++) {
    const row = i % rows;
    const x = (r.next() - 0.5) * width, z = -row * 45 - r.range(0, 20);
    const tall = r.chance(0.35 + row * 0.1);
    const h = tall ? r.range(hMax * 0.4, hMax) : r.range(15, hMax * 0.25);
    const mat = r.pick(["glass", "glass", "steel", "stone"]);
    tower(m, x, z, r.range(14, 30), r.range(14, 30), h, mat,
      tall ? r.int(1, 3) : 1);
  }
  if (o.landmark) landmark(m, hMax * 1.6);
  return m;
}

function landmark(m: Mesh, h: number): void {
  const f = up(0, 30);
  let base = 0, w = 36;
  for (let i = 0; i < 5; i++) {
    const seg = h * [0.35, 0.25, 0.18, 0.1, 0.06][i]!;
    addBox(m, { ...f, o: [0, base, 30] }, w, w, seg, "glass", 0.8);
    base += seg; w *= 0.8;
  }
  addBox(m, { ...f, o: [0, base, 30] }, 1.2, 1.2, h * 0.14, "steel", 0.2);
}
