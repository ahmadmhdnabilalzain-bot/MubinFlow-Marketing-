// Checks of a finished glb (LEDGER 4tl): the object stands on the ground
// (no gap under it), within the triangle and size budget. Reads the glb's
// own accessors; no model is called.

/** The JSON part of a glb. */
export function glbJson(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a glb');
  return JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString());
}

function matrixOf(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale ?? [1, 1, 1];
  const [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx,
    2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy,
    2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz,
    (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
}

/** The world bounding box of every mesh node: { min, max } in metres. */
export function bounds(json) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const walk = (i, parent) => {
    const n = json.nodes[i];
    const m = mul(parent, matrixOf(n));
    if (n.mesh !== undefined) {
      for (const p of json.meshes[n.mesh].primitives) {
        const a = json.accessors[p.attributes.POSITION];
        for (let c = 0; c < 8; c++) {
          const v = [c & 1 ? a.max[0] : a.min[0], c & 2 ? a.max[1] : a.min[1],
            c & 4 ? a.max[2] : a.min[2]];
          const w = [0, 1, 2].map((r) => m[r] * v[0] + m[4 + r] * v[1]
            + m[8 + r] * v[2] + m[12 + r]);
          w.forEach((x, r) => {
            min[r] = Math.min(min[r], x);
            max[r] = Math.max(max[r], x);
          });
        }
      }
    }
    (n.children ?? []).forEach((c) => walk(c, m));
  };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  (json.scenes[json.scene ?? 0].nodes).forEach((i) => walk(i, I));
  return { min, max };
}

function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    }
  }
  return o;
}

/** The gap under the object in metres: its lowest point above y = 0
 * (negative when it sinks). */
export const groundGap = (buf) => bounds(glbJson(buf)).min[1];

/** Problems of a finished model: ground contact, size, triangles. */
export function finishProblems(buf, { tris, maxTris = 40000,
  tol = 0.0005 } = {}) {
  const { min, max } = bounds(glbJson(buf));
  const out = [];
  if (Math.abs(min[1]) > tol) out.push(`gap under the object: ${
    (min[1] * 1000).toFixed(2)} mm`);
  if (max[1] - min[1] < 0.01) out.push('the object is under 1 cm tall');
  if (tris !== undefined && tris > maxTris) out.push(`${tris} triangles`
    + ` over ${maxTris}`);
  return out;
}
