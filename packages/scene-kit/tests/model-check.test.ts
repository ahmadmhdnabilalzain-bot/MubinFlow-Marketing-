import { describe, expect, it } from "vitest";
import { checkModel } from "../src/checks/model-check";
import { readGltf } from "../src/checks/gltf";
import { RENDER_BUDGET, WEB_BUDGET, type ModelStats }
  from "../src/checks/model-stats";

// A tetrahedron, wound so the faces point outwards.
const POS = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];
const FACES = [0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3];

function nrm(flip: boolean): number[] {
  const c = [0.25, 0.25, 0.25];
  const out: number[] = [];
  for (let i = 0; i < 4; i++) {
    const v = [0, 1, 2].map((k) => POS[i * 3 + k]! - c[k]!);
    out.push(...v.map((x) => (flip ? -x : x)));
  }
  return out;
}

function glb(opts: { drop?: number; flip?: boolean; scale?: number[];
  uri?: string } = {}): Buffer {
  const idx = FACES.slice(0, 12 - (opts.drop ?? 0) * 3);
  const f = Buffer.alloc((POS.length * 2) * 4 + idx.length * 2);
  POS.forEach((v, i) => f.writeFloatLE(v, i * 4));
  nrm(!!opts.flip).forEach((v, i) => f.writeFloatLE(v, 48 + i * 4));
  idx.forEach((v, i) => f.writeUInt16LE(v, 96 + i * 2));
  const bin = Buffer.concat([f, Buffer.alloc((4 - (f.length % 4)) % 4)]);
  const json = { asset: { version: "2.0" },
    nodes: [{ name: "thing", mesh: 0, scale: opts.scale }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 },
      indices: 2 }] }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 4, type: "VEC3" },
      { bufferView: 1, componentType: 5126, count: 4, type: "VEC3" },
      { bufferView: 2, componentType: 5123, count: idx.length,
        type: "SCALAR" }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 48 },
      { buffer: 0, byteOffset: 48, byteLength: 48 },
      { buffer: 0, byteOffset: 96, byteLength: idx.length * 2 }],
    images: opts.uri ? [{ uri: opts.uri }] : undefined };
  let j = Buffer.from(JSON.stringify(json));
  j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 16 + j.length + bin.length, 8);
  const ch = (n: number, kind: number) => {
    const h = Buffer.alloc(8); h.writeUInt32LE(n, 0); h.writeUInt32LE(kind, 4);
    return h;
  };
  return Buffer.concat([head, ch(j.length, 0x4e4f534a), j,
    ch(bin.length, 0x004e4942), bin]);
}

const codes = (b: Buffer) =>
  checkModel(readGltf(b), RENDER_BUDGET).findings.map((x) => x.code);

describe("model check on glTF", () => {
  it("passes a closed, outward, unit-scale model", () => {
    const r = checkModel(readGltf(glb()), WEB_BUDGET);
    expect(r.findings).toEqual([]);
    expect(r.ok).toBe(true);
  });
  it("finds open edges and names the fix", () => {
    const r = checkModel(readGltf(glb({ drop: 1 })), WEB_BUDGET);
    const f = r.findings.find((x) => x.code === "non-manifold-open")!;
    expect(f.detail).toContain("3 open edges");
    expect(f.fix).toMatch(/fill the holes/);
  });
  it("finds flipped normals", () => {
    expect(codes(glb({ flip: true }))).toContain("flipped-normals");
  });
  it("finds unapplied scale", () => {
    expect(codes(glb({ scale: [2, 2, 2] }))).toContain("unapplied-scale");
  });
  it("finds a texture named but not in the file", () => {
    expect(codes(glb({ uri: "wood.png" }))).toContain("missing-texture");
  });
  it("counts polygons and file size against the budget", () => {
    const s = readGltf(glb());
    const small = { ...WEB_BUDGET, maxTriangles: 3, maxFileBytes: 100 };
    const c = checkModel(s, small).findings.map((x) => x.code);
    expect(c).toEqual(["too-many-polygons", "file-too-big"]);
  });
});

describe("model check on a Blender summary", () => {
  const base: ModelStats = { source: "blender", fileBytes: 1000,
    meshes: [{ name: "Cube", triangles: 12, openEdges: 0,
      overSharedEdges: 2, flippedNormals: 0, scale: [1, 1, 1] }],
    textures: [{ name: "big.png", width: 8192, height: 4096,
      bytes: 40 * 1024 * 1024 }], missingTextures: [] };
  it("finds shared edges and an oversized texture", () => {
    const c = checkModel(base, RENDER_BUDGET).findings;
    expect(c.map((x) => x.code)).toEqual(["non-manifold-shared",
      "oversized-texture"]);
    expect(c[1]!.fix).toMatch(/KTX2/);
  });
  it("says an empty scene is not ok", () => {
    const r = checkModel({ ...base, meshes: [], textures: [] },
      RENDER_BUDGET);
    expect(r.ok).toBe(false);
    expect(r.findings[0]!.code).toBe("empty-model");
  });
});
