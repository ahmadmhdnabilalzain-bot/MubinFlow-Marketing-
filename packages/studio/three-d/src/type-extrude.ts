// Flat solids (an outline and its holes) into a mesh: a front and a back
// cap, and walls between them. With a bevel the wall curves in a quarter
// circle to each cap, so a light sweeping across catches a rounded edge.
import { ShapeUtils, Vector2 } from "three";
import type { Mesh } from "./shapes";
import type { TextModel } from "./schema";
import type { Solid } from "./type-outline";

export type P2 = [number, number];

/** One ring of the walls: how far in, how high, how the normal leans. */
interface Layer { inset: number; z: number; h: number; v: number }

function layersOf(depth: number, bevel: number, seg: number): Layer[] {
  const half = depth / 2;
  if (bevel <= 0) {
    return [{ inset: 0, z: -half, h: 1, v: 0 },
      { inset: 0, z: half, h: 1, v: 0 }];
  }
  const at = (k: number, sign: number): Layer => {
    const t = (k / seg) * (Math.PI / 2);
    return { inset: bevel * (1 - Math.cos(t)), h: Math.cos(t),
      z: sign * (half - bevel + bevel * Math.sin(t)),
      v: sign * Math.sin(t) };
  };
  const out: Layer[] = [];
  for (let k = seg; k >= 0; k--) out.push(at(k, -1));
  for (let k = 0; k <= seg; k++) out.push(at(k, 1));
  return out;
}

const unit = (x: number, y: number): P2 => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

/** A ring's outward edge normals and its inward corner offsets. */
function ringFrame(r: P2[]) {
  const n = r.length;
  const out = r.map((p, i): P2 => {
    const q = r[(i + 1) % n]!;
    return unit(q[1] - p[1], p[0] - q[0]);
  });
  const miter = r.map((_, i): P2 => {
    const a = out[(i + n - 1) % n]!, b = out[i]!;
    const k = Math.max(1 + a[0] * b[0] + a[1] * b[1], 0.35);
    return [-(a[0] + b[0]) / k, -(a[1] + b[1]) / k];
  });
  /** The normal at an edge's start (s = 0) or end (s = 1). */
  const normal = (e: number, s: number): P2 => {
    const own = out[e]!, o = out[s ? (e + 1) % n : (e + n - 1) % n]!;
    return own[0] * o[0] + own[1] * o[1] > 0.64
      ? unit(own[0] + o[0], own[1] + o[1]) : own;
  };
  return { miter, normal };
}

class Builder {
  m: Mesh = { positions: [], normals: [], uvs: [], indices: [],
    groups: [] };
  /** How far back the front of the solid being built is seated. */
  sink = 0;
  constructor(private em: number) {}
  vert(x: number, y: number, z: number, n: number[]): number {
    // front faces only, so the solid keeps its asked-for bounds
    this.m.positions.push(x, y, z > 0 ? z - this.sink : z);
    this.m.normals.push(n[0]!, n[1]!, n[2]!);
    this.m.uvs.push(x / this.em, y / this.em);
    return this.m.positions.length / 3 - 1;
  }
  tri(a: number, b: number, c: number): void { this.m.indices.push(a, b, c); }
}

function walls(b: Builder, ring: P2[], layers: Layer[]): void {
  const { miter, normal } = ringFrame(ring), n = ring.length;
  for (let e = 0; e < n; e++) {
    const rows = layers.map((L) => [0, 1].map((s) => {
      const i = (e + s) % n, p = ring[i]!, m = miter[i]!, c = normal(e, s);
      return b.vert(p[0] + m[0] * L.inset, p[1] + m[1] * L.inset, L.z,
        norm3(c[0] * L.h, c[1] * L.h, L.v));
    }));
    for (let j = 0; j + 1 < rows.length; j++) {
      const [a0, b0] = rows[j]!, [a1, b1] = rows[j + 1]!;
      b.tri(a0!, b0!, b1!);
      b.tri(a0!, b1!, a1!);
    }
  }
}

const norm3 = (x: number, y: number, z: number): number[] => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

function inset(ring: P2[], by: number): P2[] {
  const { miter } = ringFrame(ring);
  return ring.map((p, i): P2 => [p[0] + miter[i]![0] * by,
    p[1] + miter[i]![1] * by]);
}

/** Front and back caps: the solid's rings drawn in, then filled. */
function caps(b: Builder, s: Solid, by: number, half: number): void {
  const rings = [s.outer, ...s.holes].map((r) => inset(r, by));
  const flat = rings.flat();
  const cut = ShapeUtils.triangulateShape(
    rings[0]!.map((p) => new Vector2(p[0], p[1])),
    rings.slice(1).map((r) => r.map((p) => new Vector2(p[0], p[1]))));
  for (const side of [1, -1]) {
    const ids = flat.map((p) => b.vert(p[0], p[1], side * half,
      [0, 0, side]));
    for (const [i, j, k] of cut) {
      const a = flat[i!]!, c = flat[j!]!, d = flat[k!]!;
      const up = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]);
      const flip = (up < 0) !== (side < 0);
      b.tri(ids[i!]!, ids[flip ? k! : j!]!, ids[flip ? j! : k!]!);
    }
  }
}

/** Share of the em between neighbouring solids' front faces. */
const SEAT = 0.0004;

/** The mesh of all solids, one part, front toward +z. */
export function extrude(solids: Solid[], m: TextModel): Mesh {
  const b = new Builder(m.size);
  const layers = layersOf(m.depth, m.bevel, m.bevelSegments);
  for (const [i, s] of solids.entries()) {
    // letters overlap where they join: two front faces in one plane
    // would flicker dark, so neighbours are seated a hair apart
    b.sink = (i % 8) * m.size * SEAT;
    for (const ring of [s.outer, ...s.holes]) walls(b, ring, layers);
    caps(b, s, m.bevel, m.depth / 2);
  }
  b.m.groups.push({ start: 0, count: b.m.indices.length, part: 0 });
  return b.m;
}
