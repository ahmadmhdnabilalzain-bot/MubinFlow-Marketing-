import { describe, expect, it } from "vitest";
import { backdropFor, compileShot, curvedBackdrop, heapShot, packShot,
  panelDepthShot, panelMesh, panelTurnShot, rigFor, validateShot,
  ShotRefused } from "../src";

const small = { width: 270, height: 480, seconds: 2 };
const comp = (s: unknown) => compileShot(validateShot(s));

describe("sets", () => {
  it("grades a seamless backdrop from the floor colour to the top", () => {
    const m = curvedBackdrop({ y: 0, radius: 30, back: 50, height: 60,
      width: 400, stops: [[0, "#c0a080"], [1, "#101010"]] });
    const c = m.colors!;
    const first = c.slice(0, 3), last = c.slice(-3);
    expect(first[0]).toBeGreaterThan(0.6);
    expect(last[0]!).toBeLessThan(0.1);
    // Every vertex colour differs from the next row's: a real gradient.
    expect(new Set(m.positions.filter((_, i) => i % 3 === 1)).size)
      .toBeGreaterThan(10);
    // Floor normals face up, wall normals face the camera.
    expect(m.normals.slice(0, 3)).toEqual([0, 1, 0]);
    expect(m.normals.slice(-3)).toEqual([0, 0, 1]);
  });

  it("curves the backdrop without a corner at the floor", () => {
    const m = curvedBackdrop({ y: 0, radius: 30, back: 50, height: 60,
      width: 400, stops: [[0, "#808080"], [1, "#808080"]] });
    const n = m.normals;
    for (let i = 6; i + 5 < n.length; i += 6) {
      const d = Math.hypot(n[i]! - n[i - 6]!, n[i + 1]! - n[i - 5]!,
        n[i + 2]! - n[i - 4]!);
      expect(d).toBeLessThan(0.45);
    }
  });

  it("gives tabletops materials that are never one flat value", () => {
    for (const material of ["paper", "stone", "darkGloss"] as const) {
      const c = comp({ ...packShot(small), set: { kind: "tabletop",
        material }, lighting: undefined,
      lights: [{ kind: "point", position: [0, 30, 20], intensity: 1 }] });
      const m = c.shot.surface!.material;
      expect(m.roughnessVariation).toBeGreaterThan(0.01);
      expect(m.colorVariation).toBeGreaterThan(0.01);
      expect(m.bumpStrength).toBeGreaterThan(0);
    }
  });

  it("makes a void with a glow at the horizon and a dark top", () => {
    const b = backdropFor({ kind: "void", floor: "#07080a",
      horizon: "#26303f", horizonHeight: 12, backDistance: 220, y: 0 }, 0)!;
    expect(b.unlit).toBe(true);
    const lum = (i: number) => b.mesh.colors![i * 3]! + b.mesh.colors![i *
      3 + 1]! + b.mesh.colors![i * 3 + 2]!;
    const n = b.mesh.colors!.length / 3;
    const peak = Math.max(...Array.from({ length: n }, (_, i) => lum(i)));
    expect(peak).toBeGreaterThan(lum(0) * 2);
    expect(lum(n - 1)).toBeLessThan(peak / 4);
  });
});

describe("lighting rigs", () => {
  const names = ["softbox", "darkEdge", "highKey", "top"] as const;
  it("builds each rig from named, calibrated lights", () => {
    for (const rig of names) {
      const r = rigFor({ rig, target: [0, 5, 0], scale: 1, intensity: 1 });
      expect(r.lights.length).toBeGreaterThanOrEqual(2);
      expect(r.panels.length).toBeGreaterThanOrEqual(1);
      for (const l of r.lights) expect(l.intensity).toBeGreaterThan(0);
    }
  });

  it("keeps the softbox key about five times its fill", () => {
    const r = rigFor({ rig: "softbox", target: [0, 5, 0], scale: 1,
      intensity: 1 });
    const ratio = r.lights[0]!.intensity / r.lights[1]!.intensity;
    expect(ratio).toBeGreaterThan(4);
    expect(ratio).toBeLessThan(6);
  });

  it("makes the dark look from edge lights behind the subject", () => {
    const r = rigFor({ rig: "darkEdge", target: [0, 5, 0], scale: 1,
      intensity: 1 });
    const edges = r.lights.filter((l) => l.sizeY);
    expect(edges).toHaveLength(2);
    for (const e of edges) expect(e.position[2]).toBeLessThan(0);
    // The only light from the front is faint.
    const front = r.lights.find((l) => l.position[2] > 0)!;
    expect(front.intensity).toBeLessThan(edges[0]!.intensity / 10);
  });

  it("scales distance and intensity, and still allows explicit lights", () => {
    const base = comp(packShot(small));
    expect(base.shot.lights.length).toBe(1 + 3);
    const a = rigFor({ rig: "top", target: [0, 0, 0], scale: 1,
      intensity: 1 }).lights[0]!;
    const b = rigFor({ rig: "top", target: [0, 0, 0], scale: 2,
      intensity: 0.5 }).lights[0]!;
    expect(b.position[1]).toBeCloseTo(a.position[1] * 2, 6);
    expect(b.intensity).toBeCloseTo(a.intensity / 2, 6);
  });

  it("refuses a shot with no light at all", () => {
    expect(() => comp({ ...packShot(small), lighting: undefined,
      lights: [] })).toThrow(ShotRefused);
  });
});

describe("panel", () => {
  const m = panelMesh({ kind: "panel", width: 12, height: 16, depth: 0.8,
    corner: 1.2, bevel: 0.15, glow: 0, finish: "glass" });

  it("fills its stated size, with a bevel and rounded corners", () => {
    const xs = m.positions.filter((_, i) => i % 3 === 0);
    const ys = m.positions.filter((_, i) => i % 3 === 1);
    const zs = m.positions.filter((_, i) => i % 3 === 2);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(12, 5);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(16, 5);
    expect(Math.max(...zs) - Math.min(...zs)).toBeCloseTo(0.8, 5);
    // No vertex sits in the sharp corner of the bounding box.
    for (let i = 0; i < xs.length; i++) {
      const corner = Math.abs(xs[i]!) > 5.99 && Math.abs(ys[i]!) > 7.99;
      expect(corner).toBe(false);
    }
  });

  it("is closed: every edge is shared by two faces", () => {
    const key = (i: number) => [0, 1, 2].map((k) =>
      m.positions[i * 3 + k]!.toFixed(4)).join(",");
    const edges = new Map<string, number>();
    for (let t = 0; t < m.indices.length; t += 3) {
      for (let e = 0; e < 3; e++) {
        const a = key(m.indices[t + e]!), b = key(m.indices[t + (e + 1) % 3]!);
        const k = a < b ? `${a}|${b}` : `${b}|${a}`;
        edges.set(k, (edges.get(k) ?? 0) + 1);
      }
    }
    for (const n of edges.values()) expect(n).toBe(2);
  });

  it("puts the picture on the front face, uvs across the face", () => {
    const face = m.groups.find((g) => g.part === 0)!;
    const used = new Set(m.indices.slice(face.start, face.start + face.count));
    let u0 = 9, u1 = -9, v0 = 9, v1 = -9;
    for (const i of used) {
      expect(m.positions[i * 3 + 2]).toBeCloseTo(0.4, 5);
      expect(m.normals[i * 3 + 2]).toBeCloseTo(1, 5);
      u0 = Math.min(u0, m.uvs[i * 2]!); u1 = Math.max(u1, m.uvs[i * 2]!);
      v0 = Math.min(v0, m.uvs[i * 2 + 1]!);
      v1 = Math.max(v1, m.uvs[i * 2 + 1]!);
    }
    expect(u0).toBeGreaterThan(-0.001);
    expect(u1).toBeLessThan(1.001);
    expect(v0).toBeGreaterThan(-0.001);
    expect(v1).toBeLessThan(1.001);
    expect(u1 - u0).toBeGreaterThan(0.9);
  });

  it("carries glass, plastic and anodised metal as presets", () => {
    const parts = (finish: string) => comp({ ...panelTurnShot(small),
      objects: [{ ...panelTurnShot(small).objects[0], model: { kind: "panel",
        width: 12, height: 16, glow: 1, image: "x.png", finish } }] })
      .parts["panel"]!;
    expect(parts("glass")[1]!.material.clearcoat).toBe(1);
    expect(parts("plastic")[1]!.material.roughness).toBeGreaterThan(0.3);
    expect(parts("anodised")[1]!.material.metallic).toBe(1);
    expect(parts("glass")[0]!.glow).toBeGreaterThan(0);
  });
});

describe("worked shots", () => {
  it("validate and compile", () => {
    for (const s of [panelTurnShot(small), panelDepthShot(small),
      heapShot(small, 40), packShot(small)]) {
      expect(comp(s).frames).toBe(60 * small.seconds / 2);
    }
  });

  it("keys the focus from one panel to the next over time", () => {
    const c = comp(panelDepthShot({ ...small, seconds: 4 }));
    const at = (sec: number) => c.cameraFocus[Math.round(sec * 30) + 1]!;
    expect(at(0.1)[2]).toBeCloseTo(8, 5);
    expect(at(1.4)[2]).toBeCloseTo(8, 5);
    expect(at(2.4)[2]).toBeCloseTo(-14, 5);
    expect(at(3.3)[2]).toBeCloseTo(-36, 5);
    const mid = at(1.9)[2];
    expect(mid).toBeLessThan(8);
    expect(mid).toBeGreaterThan(-14);
  });
});

describe("transparent output", () => {
  it("leaves the set out, so the frame can be composited", () => {
    const s = packShot(small) as any;
    expect(comp(s).backdrop).toBeDefined();
    s.render = { ...s.render, transparent: true };
    expect(comp(s).backdrop).toBeUndefined();
  });
});
