// The sheet as a triangle mesh: screen positions, UVs and normals.
import type { Cloth, Vec3 } from "./types";

export interface Mesh {
  /** Screen x y per vertex, depth z per vertex (toward the viewer). */
  sx: Float32Array;
  sy: Float32Array;
  z: Float32Array;
  u: Float32Array;
  v: Float32Array;
  /** Unit normal per vertex, x y z. */
  n: Float32Array;
  /** Triangles as vertex index triples. */
  tri: Uint32Array;
}

const unit = (x: number, y: number, z: number): Vec3 => {
  const d = Math.hypot(x, y, z) || 1;
  return [x / d, y / d, z / d];
};

/** Triangle index list for a grid: two triangles a cell. */
export function triangles(cols: number, rows: number): Uint32Array {
  const t = new Uint32Array((cols - 1) * (rows - 1) * 6);
  let o = 0;
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
      t.set([a, b, c, b, d, c], o); o += 6;
    }
  return t;
}

function normalAtPoint(c: Cloth, i: number, j: number): Vec3 {
  const at = (a: number, b: number, k: number) =>
    c.pos[(Math.min(c.rows - 1, Math.max(0, b)) * c.cols
      + Math.min(c.cols - 1, Math.max(0, a))) * 3 + k]!;
  const t = [0, 1, 2].map((k) => at(i + 1, j, k) - at(i - 1, j, k));
  const s = [0, 1, 2].map((k) => at(i, j + 1, k) - at(i, j - 1, k));
  // Across (x) cross down (y) is +z: a flat sheet faces the viewer.
  return unit(t[1]! * s[2]! - t[2]! * s[1]!, t[2]! * s[0]! - t[0]! * s[2]!,
    t[0]! * s[1]! - t[1]! * s[0]!);
}

/** Projects the sheet onto a view of `w` by `h`, with mild depth. */
export function buildMesh(c: Cloth, w: number, h: number): Mesh {
  const n = c.cols * c.rows, m: Mesh = { sx: new Float32Array(n),
    sy: new Float32Array(n), z: new Float32Array(n),
    u: new Float32Array(n), v: new Float32Array(n),
    n: new Float32Array(n * 3), tri: triangles(c.cols, c.rows) };
  const cx = w / 2, cy = h / 2, focal = w * 2.2;
  const ox = (w - c.width) / 2, oy = (h - c.height) / 2;
  for (let j = 0; j < c.rows; j++)
    for (let i = 0; i < c.cols; i++) {
      const k = j * c.cols + i, z = c.pos[k * 3 + 2]!;
      const s = focal / Math.max(focal * 0.2, focal - z);
      m.sx[k] = cx + (c.pos[k * 3]! + ox - cx) * s;
      m.sy[k] = cy + (c.pos[k * 3 + 1]! + oy - cy) * s;
      m.z[k] = z; m.u[k] = i / (c.cols - 1); m.v[k] = j / (c.rows - 1);
      m.n.set(normalAtPoint(c, i, j), k * 3);
    }
  return m;
}
