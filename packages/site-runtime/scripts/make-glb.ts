// Writes a small valid GLB (a rounded-ish box) for the demo and the
// tests, so no outside model is needed. Pure bytes, no dependency.
const BOX: number[][] = [
  [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
];

function face(n: number[]): { p: number[]; n: number[] }[] {
  const [nx, ny, nz] = n as [number, number, number];
  const u = nx !== 0 ? [0, 1, 0] : [1, 0, 0];
  const v = [ny * (u[2] ?? 0) - nz * (u[1] ?? 0),
    nz * (u[0] ?? 0) - nx * (u[2] ?? 0),
    nx * (u[1] ?? 0) - ny * (u[0] ?? 0)];
  const c: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return c.map(([a, b]) => ({
    p: [0, 1, 2].map((i) => (n[i] ?? 0) + a * (u[i] ?? 0) + b * (v[i] ?? 0))
      .map((x) => x * 0.8),
    n,
  }));
}

export function makeGlb(): Buffer {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  BOX.forEach((n, f) => {
    face(n).forEach((q) => { pos.push(...q.p); nor.push(...q.n); });
    const o = f * 4;
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  const pb = Buffer.from(new Float32Array(pos).buffer);
  const nb = Buffer.from(new Float32Array(nor).buffer);
  const ib = Buffer.from(new Uint16Array(idx).buffer);
  const bin = Buffer.concat([pb, nb, ib]);
  const json = {
    asset: { version: "2.0", generator: "site-runtime demo" },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 },
      indices: 2, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: {
      baseColorFactor: [0.2, 0.45, 0.9, 1], metallicFactor: 0.3,
      roughnessFactor: 0.5 } }],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: pb.length, target: 34962 },
      { buffer: 0, byteOffset: pb.length, byteLength: nb.length,
        target: 34962 },
      { buffer: 0, byteOffset: pb.length + nb.length,
        byteLength: ib.length, target: 34963 }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 24, type: "VEC3",
        min: [-1.6, -1.6, -1.6], max: [1.6, 1.6, 1.6] },
      { bufferView: 1, componentType: 5126, count: 24, type: "VEC3" },
      { bufferView: 2, componentType: 5123, count: 36, type: "SCALAR" }],
  };
  return pack(JSON.stringify(json), bin);
}

const pad4 = (b: Buffer, fill: number): Buffer => {
  const n = (4 - (b.length % 4)) % 4;
  return n ? Buffer.concat([b, Buffer.alloc(n, fill)]) : b;
};

function pack(json: string, bin: Buffer): Buffer {
  const j = pad4(Buffer.from(json), 0x20);
  const b = pad4(bin, 0);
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
