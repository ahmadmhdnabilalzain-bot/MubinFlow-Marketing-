// Set pieces: a pointed-arch arcade (a colonnade as in a courtyard or
// souk), and props: crates, barrels, a stack of both. Seeded, simple,
// built from the same box and prism rules as the ships.
import {
  addBox, addPrism, newMesh, WORLD, type Frame, type Mesh,
} from "./mesh";
import type { Palette } from "./obj";
import { makeRng } from "./rng";

export type ArcadeOptions = {
  seed: number | string;
  /** Arches in a row (1 to 12). */
  arches?: number;
  /** Opening width and height of one arch, metres. */
  span?: number;
  height?: number;
  /** Wall thickness. */
  depth?: number;
};

export const SET_PALETTE: Palette = {
  plaster: { color: [0.86, 0.78, 0.64], rough: 0.85 },
  stone: { color: [0.62, 0.55, 0.46], rough: 0.9 },
  wood: { color: [0.42, 0.27, 0.15], rough: 0.7 },
  metal: { color: [0.35, 0.37, 0.4], metallic: 0.8, rough: 0.45 },
};

/** Opening height at distance u from the arch centre: a pointed arch
 * is two arcs that meet at the top. */
export function archHeight(u: number, span: number, rise: number): number {
  const half = span / 2, a = Math.abs(u);
  if (a >= half) return 0;
  const c = (rise * rise - half * half) / (2 * half);
  const rad = half + c;
  return Math.sqrt(Math.max(0, rad * rad - (a + c) * (a + c)));
}

export function makeArcade(o: ArcadeOptions): Mesh {
  const r = makeRng(o.seed), m = newMesh();
  const n = Math.min(12, Math.max(1, o.arches ?? 5));
  const span = o.span ?? 3, h = o.height ?? 5, d = o.depth ?? 0.8;
  const pier = r.range(0.5, 0.8), slices = 14, springing = h * 0.55;
  for (let i = 0; i < n; i++) {
    const x0 = i * (span + pier);
    addBox(m, at(x0 - pier / 2, 0, d), pier, d, h, "stone");
    for (let s = 0; s < slices; s++) {
      const u = -span / 2 + (s + 0.5) * span / slices;
      const top = springing + archHeight(u, span, h - springing - 0.8);
      const sx = x0 + span / 2 + u, w = span / slices;
      addBox(m, at(sx, top, d), w, d, h - top, "plaster");
    }
  }
  addBox(m, at(n * (span + pier) - pier / 2, 0, d), pier, d, h, "stone");
  return m;
}

function at(x: number, y: number, d: number): Frame {
  return { o: [x, y, -d / 2], x: [1, 0, 0], y: [0, 0, 1], z: [0, 1, 0] };
}

export type PropsOptions = {
  seed: number | string;
  count?: number;
  /** Crates and barrels in the mix, 0 to 1 barrels. */
  barrels?: number;
};

export function makeProps(o: PropsOptions): Mesh {
  const r = makeRng(o.seed), m = newMesh();
  const n = Math.min(40, Math.max(1, o.count ?? 8));
  const cols = Math.ceil(Math.sqrt(n));
  for (let i = 0; i < n; i++) {
    const x = (i % cols) * 1.4 + r.range(-0.1, 0.1);
    const z = Math.floor(i / cols) * 1.4 + r.range(-0.1, 0.1);
    const f: Frame = { ...WORLD, o: [x, 0, z], x: [1, 0, 0],
      y: [0, 0, -1], z: [0, 1, 0] };
    const stack = r.int(1, 3);
    for (let k = 0; k < stack; k++) {
      const g = { ...f, o: [x, k * 0.8, z] as [number, number, number] };
      if (r.chance(o.barrels ?? 0.3)) {
        addPrism(m, g, 0.35, 0.35, 0.8, 14, "metal");
      } else addBox(m, g, r.range(0.7, 0.9), r.range(0.7, 0.9), 0.8, "wood");
    }
  }
  return m;
}
