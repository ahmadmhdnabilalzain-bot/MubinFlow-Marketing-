// Triangle-free polygon meshes made from profiles: extrude, revolve.
import type { P2 } from "./sketch";
import type { V3 } from "./vec";

export interface Mesh {
  vertices: V3[];
  faces: number[][];
  smooth?: boolean;
}

/** Signed area: positive when the polygon runs anticlockwise. */
export function area(p: P2[]): number {
  let s = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  });
  return s / 2;
}

/** Prism of a simple polygon, base at z0, height h. */
export function extrude(poly: P2[], h: number, z0 = 0): Mesh {
  const p = area(poly) < 0 ? poly.slice().reverse() : poly;
  const n = p.length;
  const vertices: V3[] = [
    ...p.map((q): V3 => [q[0], q[1], z0]),
    ...p.map((q): V3 => [q[0], q[1], z0 + h]),
  ];
  const faces: number[][] = [
    Array.from({ length: n }, (_, i) => n - 1 - i),
    Array.from({ length: n }, (_, i) => n + i),
  ];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    faces.push([i, j, n + j, n + i]);
  }
  return { vertices, faces };
}

/** Lathe of a profile of [radius, z] points about the z axis. */
export function revolve(profile: P2[], segments = 48): Mesh {
  const vertices: V3[] = [];
  const faces: number[][] = [];
  const m = profile.length;
  for (let s = 0; s < segments; s++) {
    const a = (2 * Math.PI * s) / segments;
    for (const [r, z] of profile) {
      vertices.push([r * Math.cos(a), r * Math.sin(a), z]);
    }
  }
  const at = (s: number, k: number): number => (s % segments) * m + k;
  for (let s = 0; s < segments; s++) {
    for (let k = 0; k < m - 1; k++) {
      const r0 = profile[k]![0], r1 = profile[k + 1]![0];
      if (r0 === 0 && r1 === 0) continue;
      const q = [at(s, k), at(s + 1, k), at(s + 1, k + 1), at(s, k + 1)];
      faces.push(r0 === 0 ? [q[0]!, q[2]!, q[3]!] : r1 === 0
        ? [q[0]!, q[1]!, q[2]!] : q);
    }
  }
  return { vertices, faces, smooth: true };
}

export interface Bounds { min: V3; max: V3; size: V3; center: V3 }

export function bounds(vs: V3[]): Bounds {
  const min: V3 = [Infinity, Infinity, Infinity];
  const max: V3 = [-Infinity, -Infinity, -Infinity];
  for (const v of vs) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k]!, v[k]!);
      max[k] = Math.max(max[k]!, v[k]!);
    }
  }
  const size: V3 = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  return { min, max, size,
    center: [min[0] + size[0] / 2, min[1] + size[1] / 2,
      min[2] + size[2] / 2] };
}

/** Surface area of a mesh made of planar faces (for checks). */
export function surfaceArea(m: Mesh): number {
  let total = 0;
  for (const f of m.faces) {
    const o = m.vertices[f[0]!]!;
    for (let i = 1; i < f.length - 1; i++) {
      const a = m.vertices[f[i]!]!, b = m.vertices[f[i + 1]!]!;
      const u = [a[0] - o[0], a[1] - o[1], a[2] - o[2]];
      const w = [b[0] - o[0], b[1] - o[1], b[2] - o[2]];
      const c = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!,
        u[0]! * w[1]! - u[1]! * w[0]!];
      total += Math.hypot(c[0]!, c[1]!, c[2]!) / 2;
    }
  }
  return total;
}
