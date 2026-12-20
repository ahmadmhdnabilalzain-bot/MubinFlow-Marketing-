// Writes a made test GLB of a phone: a dark body (box) and a flat
// quad named "Screen" on its front face. The quad's UVs follow glTF
// (origin top left, v down). Pure bytes, no outside model. Used by the
// screen tests and the live proof.
const f32 = (a: number[]) => Buffer.from(new Float32Array(a).buffer);
const u16 = (a: number[]) => Buffer.from(new Uint16Array(a).buffer);

const FACES: number[][] = [
  [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
];

function body(w: number, h: number, d: number) {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  FACES.forEach((n, f) => {
    const u = n[0] !== 0 ? [0, 1, 0] : [1, 0, 0];
    const v = [n[1]! * u[2]! - n[2]! * u[1]!, n[2]! * u[0]! - n[0]! * u[2]!,
      n[0]! * u[1]! - n[1]! * u[0]!];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const p = [0, 1, 2].map((i) => (n[i]! + a * u[i]! + b * v[i]!) * 0.5);
      pos.push(p[0]! * w, p[1]! * h, p[2]! * d);
      nor.push(...n);
    }
    idx.push(f * 4, f * 4 + 1, f * 4 + 2, f * 4, f * 4 + 2, f * 4 + 3);
  });
  return { pos, nor, idx };
}

export interface PhoneGlbOptions { name?: string }

export function makePhoneGlb(o: PhoneGlbOptions = {}): Buffer {
  const W = 0.8, H = 1.6, D = 0.1, sw = 0.72, sh = 1.5;
  const b = body(W, H, D), z = D / 2 + 0.002;
  const spos = [-sw / 2, sh / 2, z, sw / 2, sh / 2, z,
    sw / 2, -sh / 2, z, -sw / 2, -sh / 2, z];
  const parts = [f32(b.pos), f32(b.nor), u16(b.idx), f32(spos),
    f32([0, 0, 1, 0, 1, 1, 0, 1]), f32([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
    u16([0, 2, 1, 0, 3, 2])];
  let at = 0;
  const views = parts.map((p, i) => {
    const v = { buffer: 0, byteOffset: at, byteLength: p.length,
      ...(i === 2 || i === 6 ? { target: 34963 } : { target: 34962 }) };
    at += p.length;
    return v;
  });
  const json = {
    asset: { version: "2.0", generator: "site-runtime screen test" },
    scene: 0, scenes: [{ nodes: [0, 1] }],
    nodes: [{ name: "Body", mesh: 0 }, { name: o.name ?? "Screen", mesh: 1 }],
    meshes: [
      { name: "Body", primitives: [{ attributes: { POSITION: 0, NORMAL: 1 },
        indices: 2, material: 0 }] },
      { name: o.name ?? "Screen", primitives: [{ attributes: {
        POSITION: 3, TEXCOORD_0: 4, NORMAL: 5 }, indices: 6, material: 1 }] }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.1, 0.1, 0.12, 1],
      metallicFactor: 0.2, roughnessFactor: 0.6 } },
    { pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 1],
      metallicFactor: 0, roughnessFactor: 1 } }],
    buffers: [{ byteLength: at }], bufferViews: views,
    accessors: [
      { bufferView: 0, componentType: 5126, count: 24, type: "VEC3",
        min: [-W / 2, -H / 2, -D / 2], max: [W / 2, H / 2, D / 2] },
      { bufferView: 1, componentType: 5126, count: 24, type: "VEC3" },
      { bufferView: 2, componentType: 5123, count: 36, type: "SCALAR" },
      { bufferView: 3, componentType: 5126, count: 4, type: "VEC3",
        min: [-sw / 2, -sh / 2, z], max: [sw / 2, sh / 2, z] },
      { bufferView: 4, componentType: 5126, count: 4, type: "VEC2" },
      { bufferView: 5, componentType: 5126, count: 4, type: "VEC3" },
      { bufferView: 6, componentType: 5123, count: 6, type: "SCALAR" }],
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
