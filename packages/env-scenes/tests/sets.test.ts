import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildEnvironment } from "../src/scene";
import { SETS } from "../src/sets";
import { FAMILY_IDS, type FamilyId } from "../src/types";

const IDS = Object.keys(SETS) as FamilyId[];
const make = (f: FamilyId, o = {}) => buildEnvironment(THREE, f, o);

describe("staged sets", () => {
  it("every set is a listed family and the library has thirteen", () => {
    expect(IDS.sort()).toEqual(["creek", "fort", "gallery", "oasis"]);
    IDS.forEach((f) => expect(FAMILY_IDS).toContain(f));
    expect(FAMILY_IDS.length).toBe(13);
  });
  it("each set has its own geometry", () => {
    const n = IDS.map((f) => make(f).triangles());
    expect(new Set(n).size).toBe(IDS.length);
  });
  it("the finish reaches the hero parts", () => {
    for (const f of IDS) {
      const metal = (id: "chrome" | "matte") => {
        let any = false;
        make(f, { finish: id }).scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
          if (m?.isMeshPhysicalMaterial) any = any
            || (id === "chrome" ? m.metalness === 1 : m.roughness > 0.9);
        });
        return any;
      };
      expect(metal("chrome"), f).toBe(true);
      expect(metal("matte"), f).toBe(true);
    }
  });
  it("the brand colour reaches the gallery panels", () => {
    const cols: number[] = [];
    make("gallery", { accent: "#00ff88" }).scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (m?.color) cols.push(m.color.getHex());
    });
    expect(cols).toContain(0x00ff88);
  });
  it("a seed moves the scatter; the same seed repeats it", () => {
    const at = (s: number) => {
      const m = make("oasis", { seed: s }).scene.children.find((c) =>
        (c as THREE.InstancedMesh).isInstancedMesh && (c as
          THREE.InstancedMesh).count === 14) as THREE.InstancedMesh;
      return Array.from(m.instanceMatrix.array.slice(12, 15));
    };
    expect(at(2)).toEqual(at(2));
    expect(at(2)).not.toEqual(at(3));
  });
  it("the phone form is lighter than the desktop", () => {
    expect(make("creek", { form: "phone" }).triangles())
      .toBeLessThan(make("creek").triangles());
  });
});
