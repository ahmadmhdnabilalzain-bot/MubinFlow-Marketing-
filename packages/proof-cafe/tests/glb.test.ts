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
  it("is a well-formed binary glTF 2.0", () => {
    expect(dv.getUint32(0, true)).toBe(0x46546c67);
    expect(dv.getUint32(4, true)).toBe(2);
    expect(dv.getUint32(8, true)).toBe(glb.byteLength);
    expect(jsonLen % 4).toBe(0);
    expect(json.asset.version).toBe("2.0");
  });
  it("names a material per part", () => {
    expect(json.materials.map((m: { name: string }) => m.name))
      .toEqual(["kraft", "label", "valve"]);
    expect(json.meshes[0].primitives).toHaveLength(3);
  });
  it("describes every accessor inside its buffer view", () => {
    for (const a of json.accessors) {
      const v = json.bufferViews[a.bufferView];
      const size = { VEC3: 12, VEC2: 8, SCALAR: 2 }[a.type as string]!;
      expect(a.count * size).toBeLessThanOrEqual(v.byteLength);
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
