import { describe, expect, it } from "vitest";
import { buildBag } from "../src/bag-model";
import { writeGlb } from "../src/glb";
import { MODEL_BUDGET } from "../src/hero";
import { MATS } from "../src/materials";

const glb = writeGlb(buildBag(), MATS);
const dv = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
const jsonLen = dv.getUint32(12, true);
const json = JSON.parse(new TextDecoder().decode(
  glb.subarray(20, 20 + jsonLen)));

describe("the bag GLB", () => {
  it("is under the 1.5 MB model budget (and a phone's 800 KB)", () => {
    expect(glb.byteLength).toBeLessThan(MODEL_BUDGET);
    expect(glb.byteLength).toBeLessThan(800_000);
  });
  it("is quantised: under 130 KB raw", () => {
    expect(glb.byteLength).toBeLessThan(130_000);
  });
  it("is a well-formed binary glTF 2.0", () => {
    expect(dv.getUint32(0, true)).toBe(0x46546c67);
    expect(dv.getUint32(4, true)).toBe(2);
    expect(dv.getUint32(8, true)).toBe(glb.byteLength);
    expect(jsonLen % 4).toBe(0);
    expect(json.asset.version).toBe("2.0");
  });
  it("names a material per part", () => {
    expect(json.materials.map((m: { name: string }) => m.name))
      .toEqual(["kraft", "label", "valve", "origin"]);
    expect(json.meshes[0].primitives).toHaveLength(4);
    expect(json.extensionsRequired).toContain("KHR_mesh_quantization");
  });
  it("describes every accessor inside its buffer view", () => {
    for (const a of json.accessors) {
      const v = json.bufferViews[a.bufferView];
      const w = { VEC3: 3, VEC2: 2, SCALAR: 1 }[a.type as string]!;
      const c = { 5126: 4, 5120: 1, 5123: 2 }[a.componentType as number]!;
      const stride = v.byteStride ?? w * c;
      expect(a.count * stride).toBeLessThanOrEqual(v.byteLength);
    }
    const bin = json.buffers[0].byteLength;
    const last = json.bufferViews.at(-1);
    expect(last.byteOffset + last.byteLength).toBeLessThanOrEqual(bin);
  });
  it("carries position bounds for fitting", () => {
    const p = json.accessors[0];
    expect(p.min).toHaveLength(3);
    expect(p.max[1]).toBeGreaterThan(1);
  });
});
