// A small .glb reader for the element library checks: the meshes of a
// model with their vertices in world space. No dependency. Handles
// plain accessors (float positions and normals, 16 or 32 bit indices)
// and node translation, rotation, scale or matrix; not Draco or KTX2.
const COMPONENT = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1],
  5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4],
  5126: [Float32Array, 4] };
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

export function unpack(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a glb');
  let at = 12, json = null, bin = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    const body = buf.subarray(at + 8, at + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(body.toString('utf8'));
    else if (type === 0x004e4942) bin = body;
    at += 8 + len;
  }
  if (!json) throw new Error('glb without json');
  return { json, bin };
}

function accessor(g, i) {
  const a = g.json.accessors[i], v = g.json.bufferViews[a.bufferView];
  const [T, size] = COMPONENT[a.componentType];
  const n = a.count * WIDTH[a.type], stride = v.byteStride ?? 0;
  const start = g.bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out = new T(n);
  const w = WIDTH[a.type];
  if (stride && stride !== w * size) {
    const dv = new DataView(g.bin.buffer, start);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < w; c++) {
      out[k * w + c] = T === Float32Array
        ? dv.getFloat32(k * stride + c * 4, true)
        : dv[`get${T.name.replace('Array', '')}`](k * stride + c * size,
          true);
    }
  } else {
    out.set(new T(g.bin.buffer.slice(start, start + n * size)));
  }
  return out;
}

const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  }
  return o;
}
function local(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale ?? [1, 1, 1];
  const [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx,
    2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy,
    (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz,
    (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
}
const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
/** Normals use the rotation part only (uniform scale assumed). */
function turn(m, q) {
  const v = [m[0] * q[0] + m[4] * q[1] + m[8] * q[2],
    m[1] * q[0] + m[5] * q[1] + m[9] * q[2],
    m[2] * q[0] + m[6] * q[1] + m[10] * q[2]];
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** The parts of a model: { name, positions: [[x,y,z]...], normals,
 * triangles: [[a,b,c]...] } in world space, y up. */
export function readParts(buf) {
  const g = unpack(buf), parts = [];
  const scene = g.json.scenes?.[g.json.scene ?? 0]?.nodes
    ?? g.json.nodes.map((_, i) => i);
  const walk = (i, parent) => {
    const n = g.json.nodes[i], m = mul(parent, local(n));
    if (n.mesh !== undefined) {
      for (const p of g.json.meshes[n.mesh].primitives) {
        if ((p.mode ?? 4) !== 4) continue;
        const pos = accessor(g, p.attributes.POSITION);
        const nor = p.attributes.NORMAL === undefined ? null
          : accessor(g, p.attributes.NORMAL);
        const idx = p.indices === undefined ? null
          : accessor(g, p.indices);
        const positions = [], normals = [];
        for (let k = 0; k < pos.length; k += 3) {
          positions.push(apply(m, [pos[k], pos[k + 1], pos[k + 2]]));
          if (nor) normals.push(turn(m, [nor[k], nor[k + 1], nor[k + 2]]));
        }
        const tri = [];
        const count = idx ? idx.length : positions.length;
        for (let k = 0; k < count; k += 3) {
          tri.push(idx ? [idx[k], idx[k + 1], idx[k + 2]]
            : [k, k + 1, k + 2]);
        }
        parts.push({ name: n.name ?? g.json.meshes[n.mesh].name ?? '',
          positions, normals, triangles: tri });
      }
    }
    for (const c of n.children ?? []) walk(c, m);
  };
  for (const s of scene) walk(s, I);
  return parts;
}
