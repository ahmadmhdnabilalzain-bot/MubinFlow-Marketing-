import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildEnvironment, envNormalise } from "../src/scene";
import { PHONE_TRIANGLES } from "../src/budget";
import { terrainHeight } from "../src/terrain";
import { FAMILY_IDS, TIME_IDS, type EnvScene, type FamilyId }
  from "../src/types";

const make = (f: FamilyId, o = {}): EnvScene =>
  buildEnvironment(THREE, f, o);
const pos = (e: EnvScene, p: number) => {
  e.place(p);
  return e.camera.position.toArray();
};
const lights = (e: EnvScene): number => {
  let sum = 0;
  e.scene.traverse((o) => {
    const l = o as THREE.Light;
    if (l.isLight && !(l as THREE.HemisphereLight).isHemisphereLight)
      sum += l.intensity;
  });
  return sum;
};

describe.each(FAMILY_IDS)("%s", (family) => {
  it("builds a scene with geometry, lights and fog", () => {
    const e = make(family);
    expect(e.family).toBe(family);
    expect(e.triangles()).toBeGreaterThan(100);
    expect(e.scene.fog).toBeTruthy();
    expect(e.scene.children.length).toBeGreaterThanOrEqual(3);
  });
  it("the camera follows a path: it starts and ends apart", () => {
    const e = make(family);
    const a = pos(e, 0), b = pos(e, 1);
    expect(Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!))
      .toBeGreaterThan(5);
    expect(pos(e, 0.5)).not.toEqual(a);
  });
  it("time of day changes the lighting and the colours", () => {
    const [d, n] = [make(family, { time: "noon" }),
      make(family, { time: "night" })];
    expect(d.lighting.sunElevation).toBeGreaterThan(0.5);
    expect(n.lighting.sunElevation).toBeLessThan(0);
    expect((d.scene.fog as THREE.Fog).color.getHex())
      .not.toBe((n.scene.fog as THREE.Fog).color.getHex());
    expect(lights(d)).not.toBe(lights(n));
  });
  it("the phone form keeps to the triangle budget", () => {
    const phone = make(family, { form: "phone" });
    expect(phone.triangles()).toBeLessThan(PHONE_TRIANGLES);
    expect(phone.triangles()).toBeLessThanOrEqual(make(family).triangles());
  });
  it("a seed rebuilds the same world", () => {
    const a = make(family, { seed: 4 }), b = make(family, { seed: 4 });
    expect(a.triangles()).toBe(b.triangles());
    expect(pos(a, 0.3)).toEqual(pos(b, 0.3));
  });
  it("right-to-left mirrors the camera's sideways travel", () => {
    const l = pos(make(family), 0.6), r = pos(make(family, { rtl: true }),
      0.6);
    expect(r[0]).toBeCloseTo(-l[0]!, 5);
    expect(r[2]).toBeCloseTo(l[2]!, 5);
  });
  it("disposes without throwing", () => {
    expect(() => make(family).dispose()).not.toThrow();
  });
});

describe("what moves", () => {
  it("the sea surface moves with time", () => {
    const e = make("coast", { form: "phone" });
    const water = e.scene.children.find((c) => {
      const g = (c as THREE.Mesh).geometry as THREE.PlaneGeometry;
      return g?.type === "PlaneGeometry" && g.parameters.width === 400;
    }) as THREE.Mesh;
    e.update(0);
    const y0 = water.geometry.attributes["position"]!.getY(500);
    e.update(2.5);
    expect(water.geometry.attributes["position"]!.getY(500)).not.toBe(y0);
  });
  it("the abstract shapes turn", () => {
    const e = make("abstract", { form: "phone" });
    const mesh = e.scene.children.find((c) =>
      (c as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh;
    e.update(0);
    const a = mesh.instanceMatrix.array.slice(0, 16);
    e.update(1.5);
    expect(Array.from(mesh.instanceMatrix.array.slice(0, 16)))
      .not.toEqual(Array.from(a));
  });
  it("a different seed builds different terrain and shapes", () => {
    expect(terrainHeight(1, 30, 10)).not.toBe(terrainHeight(2, 30, 10));
    expect(terrainHeight(1, 30, 10)).toBe(terrainHeight(1, 30, 10));
  });
  it("the terrain leaves a low valley for the camera", () => {
    for (let z = -60; z <= 60; z += 20)
      expect(terrainHeight(11, 0, z)).toBeLessThan(5);
    expect(terrainHeight(11, 80, 0)).toBeGreaterThan(terrainHeight(11, 0, 0));
  });
});

describe("options are checked", () => {
  it("rejects what it cannot use", () => {
    expect(() => make("nowhere" as FamilyId)).toThrow(/unknown family/);
    expect(() => envNormalise({ time: "noonish" as never }))
      .toThrow(/unknown time/);
    expect(() => envNormalise({ time: NaN })).toThrow(/bad hour/);
    expect(() => envNormalise({ form: "tv" as never }))
      .toThrow(/unknown form/);
    expect(() => envNormalise({ accent: "red" })).toThrow(/#rrggbb/);
    expect(() => envNormalise({ seed: 1.5 })).toThrow(/integer/);
  });
  it("accepts every named time and an hour", () => {
    for (const t of TIME_IDS) expect(() => make("sky", { time: t }))
      .not.toThrow();
    expect(() => make("sky", { time: 9.25 })).not.toThrow();
  });
  it("the accent lights the lamp; the coast holds no buoy", () => {
    const hex = (e: EnvScene) => {
      let v = -1;
      e.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (m?.emissive && m.emissive.getHex() > 0) v = m.emissive.getHex();
      });
      return v;
    };
    expect(hex(make("interior", { accent: "#00ff88" }))).toBe(0x00ff88);
    // the buoy was an object built from a sphere: only water and sand
    expect(hex(make("coast", { accent: "#00ff88" }))).toBe(-1);
  });
});
