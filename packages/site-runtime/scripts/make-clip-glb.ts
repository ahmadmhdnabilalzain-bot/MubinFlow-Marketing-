// Writes a made test GLB that carries an animation clip: one box with
// a morph target (it widens) and a node clip that turns it and drives
// the morph weight, 0 -> 1 -> 0.25 over `seconds`. Pure bytes, no
// outside model. Used by the clip tests and the live proof.
const FACES: number[][] = [
  [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
];
const f32 = (a: number[]) => Buffer.from(new Float32Array(a).buffer);

function box(): { pos: number[]; nor: number[]; idx: number[];
  grow: number[] } {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [],
    grow: number[] = [];
  FACES.forEach((n, f) => {
    const u = n[0] !== 0 ? [0, 1, 0] : [1, 0, 0];
    const v = [n[1]! * u[2]! - n[2]! * u[1]!, n[2]! * u[0]! - n[0]! * u[2]!,
      n[0]! * u[1]! - n[1]! * u[0]!];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const p = [0, 1, 2].map((i) => (n[i]! + a * u[i]! + b * v[i]!) * 0.5);
      pos.push(...p); nor.push(...n);
      grow.push(p[0]! * 1.5, 0, 0);          // the morph: wider in x
    }
    const o = f * 4;
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  return { pos, nor, idx, grow };
}

export interface ClipGlbOptions { seconds?: number; name?: string }

export function makeClipGlb(o: ClipGlbOptions = {}): Buffer {
  const dur = o.seconds ?? 4, b = box();
  const parts = [f32(b.pos), f32(b.nor), f32(b.grow),
    Buffer.from(new Uint16Array(b.idx).buffer),
    f32([0, dur / 2, dur]),
    f32([0, 0, 0, 1, 0, 0.7071068, 0, 0.7071068, 0, 1, 0, 0]),
    f32([0, 1, 0.25])];
  const views: object[] = [];
  let at = 0;
  parts.forEach((p, i) => {
    views.push({ buffer: 0, byteOffset: at, byteLength: p.length,
      ...(i < 3 ? { target: 34962 } : i === 3 ? { target: 34963 } : {}) });
    at += p.length;
  });
  const vec3 = (view: number, count: number, extra = {}) =>
    ({ bufferView: view, componentType: 5126, count, type: "VEC3", ...extra });
  const json = {
    asset: { version: "2.0", generator: "site-runtime clip test" },
    scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: "Product", mesh: 0, weights: [0] }],
    meshes: [{ name: "Body", weights: [0], extras: { targetNames: ["widen"] },
      primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 3,
        material: 0, targets: [{ POSITION: 2 }] }] }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.85, 0.62, 0.2, 1],
      metallicFactor: 0.4, roughnessFactor: 0.45 } }],
    buffers: [{ byteLength: at }], bufferViews: views,
    accessors: [
      vec3(0, 24, { min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] }),
      vec3(1, 24), vec3(2, 24),
      { bufferView: 3, componentType: 5123, count: 36, type: "SCALAR" },
      { bufferView: 4, componentType: 5126, count: 3, type: "SCALAR",
        min: [0], max: [dur] },
      { bufferView: 5, componentType: 5126, count: 3, type: "VEC4" },
      { bufferView: 6, componentType: 5126, count: 3, type: "SCALAR" }],
    animations: [{ name: o.name ?? "open", samplers: [
      { input: 4, output: 5, interpolation: "LINEAR" },
      { input: 4, output: 6, interpolation: "LINEAR" }],
    channels: [{ sampler: 0, target: { node: 0, path: "rotation" } },
      { sampler: 1, target: { node: 0, path: "weights" } }] }],
  };
  return pack(JSON.stringify(json), Buffer.concat(parts));
}

const pad4 = (b: Buffer, fill: number): Buffer => {
  const n = (4 - (b.length % 4)) % 4;
  return n ? Buffer.concat([b, Buffer.alloc(n, fill)]) : b;
};

function pack(json: string, bin: Buffer): Buffer {
  const j = pad4(Buffer.from(json), 0x20), b = pad4(bin, 0);
  const head = Buffer.alloc(12);
  head.write("glTF", 0, "ascii");
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + j.length + 8 + b.length, 8);
  const ch = (len: number, type: string) => {
    const h = Buffer.alloc(8);
    h.writeUInt32LE(len, 0);
    h.write(type, 4, "ascii");
    return h;
  };
  return Buffer.concat([head, ch(j.length, "JSON"), j,
    ch(b.length, "BIN\0"), b]);
}
