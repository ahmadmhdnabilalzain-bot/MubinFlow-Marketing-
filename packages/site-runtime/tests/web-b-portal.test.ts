// cm-b-portal: the maths, the plan, the stencil settings and the draw
// order, proved without a GPU. The pictures are in the browser test.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import type { Env } from "../src/capabilities";
import {
  applyStencilTest, createMask, drawCard, drawStencil, frameAt, insideFrame,
  isFilled, planPortal, portalProgress, restCentre,
  type DrawCounts, type Drawer, type Layers, type PortalLayer,
} from "../src/web-b/portal";

const env = (o: Partial<Env> = {}): Env => ({ reducedMotion: false,
  coarsePointer: false, saveData: false, webgl: true, lowMemory: false,
  width: 1280, dpr: 2, ...o });
const ASPECTS = [0.5, 1, 16 / 9, 3];

describe("the frame grows with progress", () => {
  it("rests small at the inline end and never starts covering", () => {
    for (const a of ASPECTS) {
      const f = frameAt(0, false);
      expect(f.hw).toBeLessThan(0.6);
      expect(f.cx).toBeGreaterThan(0.2);
      expect(insideFrame(f, 0, 0, a)).toBe(false);   // the middle is outside
      expect(insideFrame(f, f.cx, 0, a)).toBe(true);
    }
  });
  it("covers every corner of the view once it is filled", () => {
    for (const a of ASPECTS) {
      const f = frameAt(0.85, false);
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) {
        expect(insideFrame(f, x!, y!, a)).toBe(true);
      }
      expect(f.radius).toBe(0);
    }
  });
  it("does not cover the corners half way", () => {
    for (const a of ASPECTS) {
      expect(insideFrame(frameAt(0.4, false), 1, 1, a)).toBe(false);
    }
  });
  it("only grows: width, height and the covered share rise", () => {
    let prev = frameAt(0, false);
    for (let i = 1; i <= 20; i++) {
      const f = frameAt(i / 20, false);
      expect(f.hw).toBeGreaterThanOrEqual(prev.hw);
      expect(f.hh).toBeGreaterThanOrEqual(prev.hh);
      expect(f.radius).toBeLessThanOrEqual(prev.radius);
      expect(Math.abs(f.cx)).toBeLessThanOrEqual(Math.abs(prev.cx) + 1e-9);
      prev = f;
    }
  });
  it("is filled from the fill point and stays covering", () => {
    expect(isFilled(0.84)).toBe(false);
    expect(isFilled(0.85)).toBe(true);
    expect(frameAt(1, false)).toEqual(frameAt(0.85, false));
    expect(isFilled(0.5, { fillAt: 0.4 })).toBe(true);
  });
  it("mirrors in right-to-left and meets in the middle", () => {
    expect(restCentre(true)).toBe(-restCentre(false));
    expect(frameAt(0, true).cx).toBeLessThan(0);
    expect(frameAt(0, true).cx).toBe(-frameAt(0, false).cx);
    expect(frameAt(1, true).cx).toBe(0);
    expect(frameAt(1, false).cx).toBe(0);
  });
  it("copes with bad numbers", () => {
    expect(frameAt(Number.NaN, false).hw).toBe(frameAt(0, false).hw);
    expect(insideFrame(frameAt(0, false), 0.5, 0, Number.NaN))
      .toBe(true);
  });
});

describe("scroll to progress", () => {
  it("pin: 0 at the top of the section, 1 at the end of its travel", () => {
    expect(portalProgress(0, 2400, 600)).toBe(0);
    expect(portalProgress(-900, 2400, 600)).toBeCloseTo(0.5, 6);
    expect(portalProgress(-1800, 2400, 600)).toBe(1);
    expect(portalProgress(500, 2400, 600)).toBe(0);
    expect(portalProgress(-9000, 2400, 600)).toBe(1);
  });
  it("pass: 0 as the block enters, 1 as it leaves", () => {
    expect(portalProgress(600, 400, 600, "pass")).toBe(0);
    expect(portalProgress(-400, 400, 600, "pass")).toBe(1);
    expect(portalProgress(100, 400, 600, "pass")).toBeCloseTo(0.5, 6);
  });
});

describe("the plan by device", () => {
  it("full: a stencil buffer, no card, drawn every frame", () => {
    expect(planPortal(env())).toMatchObject({ form: "full", stencil: true,
      card: false, loop: true });
  });
  it("phone: a render-target card, no stencil, a smaller picture", () => {
    const p = planPortal(env({ coarsePointer: true, width: 390 }));
    expect(p).toMatchObject({ form: "phone", stencil: false, card: true,
      loop: true });
    expect(p.cardScale).toBeGreaterThan(0);
    expect(p.cardScale).toBeLessThan(1);
    expect(planPortal(env({ width: 600 })).card).toBe(true);
  });
  it("reduced motion: one frame at rest, no loop", () => {
    expect(planPortal(env({ reducedMotion: true }))).toMatchObject({
      form: "still", loop: false, stencil: true, card: false });
  });
  it("no WebGL, data saver or low memory: the poster stays", () => {
    for (const e of [{ webgl: false }, { saveData: true },
      { lowMemory: true }]) {
      const p = planPortal(env(e));
      expect(p).toMatchObject({ form: "static", stencil: false,
        card: false, loop: false });
      expect(p.reason).not.toBe("");
    }
  });
});

describe("the stencil mask", () => {
  it("writes 1 where the frame is, cut by the rounded shader", () => {
    const m = createMask(THREE, "#102030", false);
    expect(m.material.stencilWrite).toBe(true);
    expect(m.material.stencilRef).toBe(1);
    expect(m.material.stencilFunc).toBe(THREE.AlwaysStencilFunc);
    expect(m.material.stencilZPass).toBe(THREE.ReplaceStencilOp);
    expect(m.material.depthWrite).toBe(false);
    expect(m.material.fragmentShader).toContain("discard");
    expect(m.mesh.frustumCulled).toBe(false);
    m.dispose();
  });
  it("the card frame touches no stencil", () => {
    const m = createMask(THREE, "#102030", true);
    expect(m.material.stencilWrite).toBe(false);
    expect((m.material.uniforms["uCard"] as { value: number }).value).toBe(1);
    m.dispose();
  });
  it("set puts the frame in the uniforms", () => {
    const m = createMask(THREE, 0xffffff, false);
    m.set({ cx: 0.3, cy: 0, hw: 0.4, hh: 0.5, radius: 0.07 }, 800, 600);
    const u = m.material.uniforms as Record<string, { value: never }>;
    expect((u["uHalf"]!.value as THREE.Vector2).toArray()).toEqual([0.4, 0.5]);
    expect((u["uRes"]!.value as THREE.Vector2).toArray()).toEqual([800, 600]);
    expect(u["uRadius"]!.value as number).toBe(0.07);
    m.dispose();
  });
  it("the inner scene is tested against 1 and the test can be undone", () => {
    const g = new THREE.BoxGeometry();
    const a = new THREE.MeshBasicMaterial(), b = new THREE.MeshBasicMaterial();
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(g, a), new THREE.Mesh(g, [a, b]));
    const undo = applyStencilTest(THREE, scene);
    for (const m of [a, b]) {
      expect(m.stencilWrite).toBe(true);
      expect(m.stencilFunc).toBe(THREE.EqualStencilFunc);
      expect(m.stencilRef).toBe(1);
      expect(m.stencilZPass).toBe(THREE.KeepStencilOp);   // never changes it
    }
    undo();
    expect(a.stencilWrite).toBe(false);
    expect(a.stencilFunc).toBe(THREE.AlwaysStencilFunc);
  });
});

function recorder() {
  const log: string[] = [];
  const names = new Map<unknown, string>();
  const r: Drawer = {
    clear: (c, d, s) => log.push(`clear ${c}/${d}/${s}`),
    clearDepth: () => log.push("clearDepth"),
    render: (s) => log.push(`render ${names.get(s)}`),
    setRenderTarget: (t) => log.push(`target ${t ? "card" : "screen"}`),
    setClearColor: (c, a) => log.push(`clearColor ${c}/${a}`),
  };
  const layer = (n: string): PortalLayer => {
    const scene = new THREE.Scene();
    names.set(scene, n);
    return { scene, camera: new THREE.PerspectiveCamera() };
  };
  const mask = createMask(THREE, "#000", false);
  names.set(mask.scene, "mask");
  const layers: Layers = { outer: layer("outer"), inner: layer("inner"),
    mask, card: null };
  return { r, log, layers, names };
}
const zero = (): DrawCounts => ({ outer: 0, inner: 0, mask: 0 });

describe("the draw order", () => {
  it("stencil: outer, frame, depth cleared, inner, one renderer", () => {
    const { r, log, layers } = recorder(), n = zero();
    drawStencil(r, layers, false, n);
    expect(log).toEqual(["target screen", "clearColor 0/0",
      "clear true/true/true", "render outer", "render mask", "clearDepth",
      "render inner"]);
    expect(n).toEqual({ outer: 1, inner: 1, mask: 1 });
  });
  it("stencil, filled: the outer scene is not drawn", () => {
    const { r, log, layers } = recorder(), n = zero();
    drawStencil(r, layers, true, n);
    expect(log).not.toContain("render outer");
    expect(log.at(-1)).toBe("render inner");
    expect(n.outer).toBe(0);
  });
  it("card: inner to the target first, then outer and the frame", () => {
    const { r, log, layers, names } = recorder(), n = zero();
    layers.card = new THREE.WebGLRenderTarget(8, 8);
    layers.mask = createMask(THREE, "#000", true);
    names.set(layers.mask.scene, "mask");
    drawCard(r, layers, false, n);
    expect(log).toEqual(["target card", "clear true/true/true",
      "render inner", "target screen", "clearColor 0/0",
      "clear true/true/true", "render outer", "render mask"]);
    expect(n).toEqual({ outer: 1, inner: 1, mask: 1 });
  });
  it("card, filled: inner straight to the screen, no target", () => {
    const { r, log, layers } = recorder(), n = zero();
    layers.card = new THREE.WebGLRenderTarget(8, 8);
    drawCard(r, layers, true, n);
    expect(log).toEqual(["target screen", "clearColor 0/0",
      "clear true/true/true", "render inner"]);
  });
});
