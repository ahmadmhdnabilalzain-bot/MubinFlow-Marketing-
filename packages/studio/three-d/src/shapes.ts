// Procedural models as plain mesh data, shared by both engines.
import type { Model } from "./schema";
import { panelMesh } from "./panel";

export interface Mesh {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
  /** Optional per-vertex sRGB colour, 0..1. */
  colors?: number[];
  groups: { start: number; count: number; part: number }[];
}

const TAU = Math.PI * 2;
const empty = (): Mesh => ({ positions: [], normals: [], uvs: [],
  indices: [], groups: [] });

function smoothNormals(m: Mesh): void {
  const acc = new Map<string, number[]>();
  const key = (i: number) => [0, 1, 2].map((k) =>
    (m.positions[i * 3 + k] ?? 0).toFixed(5)).join(",");
  const p = (i: number, k: number) => m.positions[i * 3 + k] ?? 0;
  for (let t = 0; t < m.indices.length; t += 3) {
    const [a, b, c] = [m.indices[t]!, m.indices[t + 1]!, m.indices[t + 2]!];
    const u = [0, 1, 2].map((k) => p(b, k) - p(a, k));
    const v = [0, 1, 2].map((k) => p(c, k) - p(a, k));
    const n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!,
      u[0]! * v[1]! - u[1]! * v[0]!];
    for (const i of [a, b, c]) {
      const s = acc.get(key(i)) ?? [0, 0, 0];
      acc.set(key(i), s.map((x, k) => x + n[k]!));
    }
  }
  const nv = m.positions.length / 3;
  m.normals = new Array(nv * 3).fill(0);
  for (let i = 0; i < nv; i++) {
    const s = acc.get(key(i)) ?? [0, 1, 0];
    const l = Math.hypot(s[0]!, s[1]!, s[2]!) || 1;
    for (let k = 0; k < 3; k++) m.normals[i * 3 + k] = s[k]! / l;
  }
}

/** Ellipsoid along x with a crease down one face, tips tapering. */
export function beanMesh(length: number, crease: number): Mesh {
  const a = length / 2, b = a * 0.68, c = a * 0.46;
  const nu = 40, nv = 28;
  const m = empty();
  for (let j = 0; j <= nv; j++) {
    const th = (j / nv) * Math.PI;
    for (let i = 0; i <= nu; i++) {
      const ph = (i / nu) * TAU;
      const x = a * Math.cos(th), r = Math.sin(th);
      let y = b * r * Math.cos(ph), z = c * r * Math.sin(ph);
      const taper = Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
      const yc = 0.05 * a * Math.sin(2.3 * x / a);
      const w = 0.13 * a;
      const g = Math.exp(-(((y - yc) / w) ** 2));
      if (z > 0) z -= crease * 0.75 * c * taper * g;
      y += 0.03 * a * Math.sin(1.7 * x / a) * r;
      m.positions.push(x, y, z);
      m.uvs.push(i / nu, j / nv);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const p = j * (nu + 1) + i, q = p + nu + 1;
      m.indices.push(p, q, p + 1, p + 1, q, q + 1);
    }
  }
  m.groups.push({ start: 0, count: m.indices.length, part: 0 });
  smoothNormals(m);
  return m;
}

export function sphereMesh(radius: number): Mesh {
  const m = empty();
  const nu = 48, nv = 32;
  for (let j = 0; j <= nv; j++) {
    const th = (j / nv) * Math.PI;
    for (let i = 0; i <= nu; i++) {
      const ph = (i / nu) * TAU;
      const n = [Math.sin(th) * Math.cos(ph), Math.cos(th),
        Math.sin(th) * Math.sin(ph)];
      m.positions.push(...n.map((v) => v * radius));
      m.normals.push(...n);
      m.uvs.push(i / nu, 1 - j / nv);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const p = j * (nu + 1) + i, q = p + nu + 1;
      m.indices.push(p, p + 1, q, p + 1, q + 1, q);
    }
  }
  m.groups.push({ start: 0, count: m.indices.length, part: 0 });
  return m;
}

export function boxMesh(size: [number, number, number]): Mesh {
  const m = empty();
  const h = size.map((s) => s / 2);
  const faces: [number[], number[], number[]][] = [
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]],
    [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, -1], [1, 0, 0]],
    [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]],
  ];
  for (const [n, u, v] of faces) {
    const base = m.positions.length / 3;
    for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      for (let k = 0; k < 3; k++) {
        m.positions.push(h[k]! * (n[k]! + su * u[k]! + sv * v[k]!));
      }
      m.normals.push(...n);
      m.uvs.push((su + 1) / 2, (sv + 1) / 2);
    }
    m.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  m.groups.push({ start: 0, count: m.indices.length, part: 0 });
  return m;
}

/** A can: part 0 is the label band, part 1 the metal ends and bevels. */
export function canMesh(radius: number, height: number, bevel: number): Mesh {
  const m = empty();
  const rings: { r: number; y: number; nr: number; ny: number;
    part: number; v: number }[] = [];
  const arc = (cy: number, from: number, to: number) => {
    for (let k = 0; k <= 6; k++) {
      const t = from + ((to - from) * k) / 6;
      rings.push({ r: radius - bevel + bevel * Math.cos(t),
        y: cy + bevel * Math.sin(t), nr: Math.cos(t), ny: Math.sin(t),
        part: 1, v: 0 });
    }
  };
  rings.push({ r: 0, y: 0, nr: 0, ny: -1, part: 1, v: 0 });
  rings.push({ r: radius - bevel, y: 0, nr: 0, ny: -1, part: 1, v: 0 });
  arc(bevel, -Math.PI / 2, 0);
  rings.push({ r: radius, y: bevel, nr: 1, ny: 0, part: 0, v: 0 });
  rings.push({ r: radius, y: height - bevel, nr: 1, ny: 0, part: 0, v: 1 });
  arc(height - bevel, 0, Math.PI / 2);
  rings.push({ r: radius - bevel, y: height, nr: 0, ny: 1, part: 1, v: 1 });
  rings.push({ r: 0, y: height, nr: 0, ny: 1, part: 1, v: 1 });
  const seg = 64;
  const parts: number[][] = [[], []];
  const n = seg + 1;
  for (const g of rings) {
    for (let i = 0; i <= seg; i++) {
      const ph = (i / seg) * TAU;
      m.positions.push(g.r * Math.cos(ph), g.y - height / 2,
        g.r * Math.sin(ph));
      m.normals.push(g.nr * Math.cos(ph), g.ny, g.nr * Math.sin(ph));
      m.uvs.push(1 - i / seg, g.v);
    }
  }
  for (let k = 0; k + 1 < rings.length; k++) {
    const A = rings[k]!, B = rings[k + 1]!;
    if (A.r === B.r && A.y === B.y) continue;
    const side = A.part === 0 && B.part === 0 ? 0 : 1;
    for (let i = 0; i < seg; i++) {
      const p = k * n + i, q = (k + 1) * n + i;
      parts[side]!.push(p, q, p + 1, p + 1, q, q + 1);
    }
  }
  for (const part of [0, 1]) {
    m.groups.push({ start: m.indices.length, count: parts[part]!.length,
      part });
    m.indices.push(...parts[part]!);
  }
  return m;
}

export function meshFor(model: Model): Mesh {
  switch (model.kind) {
    case "bean": return beanMesh(model.length, model.crease);
    case "sphere": return sphereMesh(model.radius);
    case "box": return boxMesh(model.size);
    case "can": return canMesh(model.radius, model.height, model.bevel);
    case "panel": return panelMesh(model);
  }
}

/** Convex points for physics: coarse, without concave details. */
export function hullPoints(model: Model): number[] {
  const out: number[] = [];
  // A ring around the x axis (or the y axis when upright is set).
  const ring = (ry: number, rz: number, at: number, n: number,
    upright = false) => {
    for (let i = 0; i < n; i++) {
      const p = (i / n) * TAU;
      const u = ry * Math.cos(p), v = rz * Math.sin(p);
      if (upright) out.push(u, at, v); else out.push(at, u, v);
    }
  };
  switch (model.kind) {
    case "bean": {
      const a = model.length / 2, b = a * 0.68, c = a * 0.46;
      for (let j = 1; j < 8; j++) {
        const th = (j / 8) * Math.PI;
        ring(b * Math.sin(th), c * Math.sin(th), a * Math.cos(th), 12);
      }
      out.push(a, 0, 0, -a, 0, 0);
      return out;
    }
    case "sphere": {
      const r = model.radius;
      for (let j = 1; j < 8; j++) {
        const th = (j / 8) * Math.PI;
        ring(r * Math.sin(th), r * Math.sin(th), r * Math.cos(th), 14);
      }
      out.push(r, 0, 0, -r, 0, 0);
      return out;
    }
    case "box": {
      const [x, y, z] = model.size.map((v) => v / 2) as
        [number, number, number];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) out.push(sx * x, sy * y, sz * z);
      }
      return out;
    }
    case "panel": {
      const [x, y, z] = [model.width / 2, model.height / 2, model.depth / 2];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) out.push(sx * x, sy * y, sz * z);
      }
      return out;
    }
    case "can": {
      const h = model.height / 2;
      ring(model.radius, model.radius, -h, 24, true);
      ring(model.radius, model.radius, h, 24, true);
      return out;
    }
  }
}
