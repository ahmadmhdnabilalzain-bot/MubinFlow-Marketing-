// The library's breadth: nine families, six lighting rigs, six finishes,
// each reachable by an option, each doing something you can measure.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { applyRig, lightingFor, RIGS } from "../src/rigs";
import { FINISHES, finishMaterial, reflective } from "../src/finishes";
import { reflectionRoom } from "../src/reflect";
import { duneHeight } from "../src/dunes";
import { buildEnvironment, envNormalise } from "../src/scene";
import { lightingAt } from "../src/time";
import { FAMILY_IDS, FINISH_IDS, RIG_IDS, type EnvScene, type FamilyId,
  type FinishId, type RigId } from "../src/types";

const make = (f: FamilyId, o = {}): EnvScene =>
  buildEnvironment(THREE, f, o);
const rims = (e: EnvScene) => { let n = 0;
  e.scene.traverse((o) => { if ((o as THREE.DirectionalLight)
    .isDirectionalLight) n++; });
  return n; };
const materials = (e: EnvScene): THREE.Material[] => { const m: THREE
  .Material[] = []; e.scene.traverse((o) => { const x = (o as THREE.Mesh)
    .material; if (x) m.push(...(Array.isArray(x) ? x : [x])); });
  return m; };

describe("breadth", () => {
  it("has at least eight families and six presets of each kind", () => {
    expect(FAMILY_IDS.length).toBeGreaterThanOrEqual(8);
    expect(RIG_IDS.length).toBeGreaterThanOrEqual(6);
    expect(FINISH_IDS.length).toBeGreaterThanOrEqual(6);
    expect(Object.keys(RIGS).sort()).toEqual([...RIG_IDS].sort());
    expect(Object.keys(FINISHES).sort()).toEqual([...FINISH_IDS].sort());
  });
});

describe("lighting rigs", () => {
  it("daylight is the hour untouched; every other rig differs", () => {
    const hour = lightingAt("noon");
    expect(applyRig(hour, "daylight")).toEqual(hour);
    expect(applyRig(hour)).toEqual(hour);
    const seen = new Set<string>();
    for (const r of RIG_IDS) seen.add(JSON.stringify(applyRig(hour, r)));
    expect(seen.size).toBe(RIG_IDS.length);
  });
  it("a rig does not depend on the hour it is given", () => {
    for (const r of RIG_IDS.filter((x) => x !== "daylight")) {
      const [a, b] = [lightingFor({ time: "noon", rig: r }),
        lightingFor({ time: "night", rig: r })];
      expect([a.sunColour, a.sunIntensity, a.fog, a.zenith])
        .toEqual([b.sunColour, b.sunIntensity, b.fog, b.zenith]);
    }
  });
  it.each(FAMILY_IDS)("%s: a rig changes its fog and its lights", (f) => {
    const [a, b] = [make(f, { rig: "daylight" }),
      make(f, { rig: "moonlit" })];
    expect((a.scene.fog as THREE.Fog).color.getHex())
      .not.toBe((b.scene.fog as THREE.Fog).color.getHex());
    expect(a.lighting.sunColour).not.toBe(b.lighting.sunColour);
  });
  it("a rig with a rim adds a back light; overcast adds none", () => {
    const flat = rims(make("studio", { rig: "overcast" }));
    for (const r of ["golden", "softbox", "moonlit", "lamplit"] as RigId[])
      expect(rims(make("studio", { rig: r }))).toBe(flat + 1);
    expect(rims(make("studio"))).toBe(flat);
  });
  it("the sky of a golden dune is warmer than its noon", () => {
    const g = lightingFor({ rig: "golden" }), n = lightingFor({});
    const red = (c: string) => parseInt(c.slice(1, 3), 16)
      - parseInt(c.slice(5, 7), 16);
    expect(red(g.sunColour)).toBeGreaterThan(red(n.sunColour) + 60);
  });
});

describe("finishes", () => {
  it("six distinct surfaces, with chrome the most metal", () => {
    const seen = new Set(FINISH_IDS.map((f) => JSON.stringify(FINISHES[f])));
    expect(seen.size).toBe(FINISH_IDS.length);
    expect(FINISHES.chrome.metalness).toBe(1);
    expect(FINISHES.matte.roughness).toBeGreaterThan(0.9);
    expect(FINISHES.frosted.transmission).toBeGreaterThan(0.5);
  });
  it("builds a physical material that carries the numbers", () => {
    for (const id of FINISH_IDS) {
      const m = finishMaterial(THREE, id, "#808080");
      expect(m.roughness).toBe(FINISHES[id].roughness);
      expect(m.metalness).toBe(FINISHES[id].metalness);
      expect(m.transmission).toBe(FINISHES[id].transmission);
    }
  });
  it("only the mirror-like finishes ask for a reflection room", () => {
    expect(reflective("matte")).toBe(false);
    expect(reflective("satin")).toBe(false);
    for (const f of ["gloss", "chrome", "brushed", "frosted"] as FinishId[])
      expect(reflective(f)).toBe(true);
    expect(reflectionRoom(THREE, lightingAt("noon")).children.length)
      .toBeGreaterThanOrEqual(3);
  });
  it.each(["studio", "skyline", "arcade", "abstract"] as FamilyId[])(
    "%s: the hero pieces take the finish", (f) => {
      const m = materials(make(f, { finish: "chrome" })).filter((x) =>
        (x as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial);
      expect(m.length).toBeGreaterThan(0);
      expect(m.some((x) => (x as THREE.MeshPhysicalMaterial)
        .metalness === 1)).toBe(true);
      const matte = materials(make(f, { finish: "matte" })).filter((x) =>
        (x as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial);
      expect(matte.some((x) => (x as THREE.MeshPhysicalMaterial)
        .roughness > 0.9)).toBe(true);
    });
});

describe("the new worlds", () => {
  it("dunes are seeded, uneven and have a steep lee", () => {
    expect(duneHeight(3, 10, 20)).toBe(duneHeight(3, 10, 20));
    expect(duneHeight(3, 10, 20)).not.toBe(duneHeight(4, 10, 20));
    const h = Array.from({ length: 80 }, (_, i) => duneHeight(3, 0, i * 3));
    expect(Math.max(...h) - Math.min(...h)).toBeGreaterThan(4);
  });
  it("each new family has its own scale of geometry", () => {
    const t = ["dunes", "skyline", "studio", "arcade"].map((f) =>
      make(f as FamilyId).triangles());
    expect(new Set(t).size).toBe(4);
    t.forEach((n) => expect(n).toBeGreaterThan(500));
  });
  it("the studio vessel turns; the arcade is a row of bays", () => {
    const e = make("studio");
    const v = e.scene.children.find((c) => (c as THREE.Mesh).geometry
      ?.type === "LatheGeometry")!;
    e.update(0); const a = v.rotation.y; e.update(3);
    expect(v.rotation.y).not.toBe(a);
    const arc = make("arcade").scene.children.find((c) =>
      (c as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh;
    expect(arc.count).toBeGreaterThanOrEqual(24);
  });
});

describe("options", () => {
  it("accepts every rig and finish and refuses the rest", () => {
    for (const r of RIG_IDS) expect(() => envNormalise({ rig: r }))
      .not.toThrow();
    for (const f of FINISH_IDS) expect(() => envNormalise({ finish: f }))
      .not.toThrow();
    expect(() => envNormalise({ rig: "neon" as never }))
      .toThrow(/unknown rig/);
    expect(() => envNormalise({ finish: "plastic" as never }))
      .toThrow(/unknown finish/);
    expect(() => make("studio", { rig: "x" as never })).toThrow();
  });
});
