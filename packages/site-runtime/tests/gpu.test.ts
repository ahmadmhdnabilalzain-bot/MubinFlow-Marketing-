import { describe, expect, it } from "vitest";
import { disableFromSearch, plan, type Policy } from "../src/gpu/ladder";
import { posterSvg } from "../src/gpu/poster";
import {
  MEMBRANE, hash, initialState, isSalt, pack, step,
} from "../src/gpu/sim";
import { COMPUTE, RENDER } from "../src/gpu/wgsl";
import { DRAW_VS, UPDATE_VS } from "../src/gpu/glsl";
import type { Frame } from "../src/gpu/types";

const pol = (o: Partial<Policy> = {}): Policy => ({
  reducedMotion: false, saveData: false, hasGpuApi: true, disable: {}, ...o,
});
const frame = (o: Partial<Frame> = {}): Frame => ({
  dt: 1 / 60, t: 0, aspect: 1.78, dir: 1, px: 9, py: 9, on: false,
  sizePx: 3, ...o,
});

describe("the ladder", () => {
  it("tries WebGPU, then WebGL2, then the poster", () => {
    expect(plan(pol()).order).toEqual(["webgpu", "webgl2", "poster"]);
  });
  it("skips WebGPU when there is no navigator.gpu, and says why", () => {
    const p = plan(pol({ hasGpuApi: false }));
    expect(p.order).toEqual(["webgl2", "poster"]);
    expect(p.skipped).toEqual([["webgpu", "no navigator.gpu"]]);
  });
  it("honours switches for each rung", () => {
    expect(plan(pol({ disable: { webgpu: true } })).order)
      .toEqual(["webgl2", "poster"]);
    expect(plan(pol({ disable: { webgl: true } })).order)
      .toEqual(["webgpu", "poster"]);
    expect(plan(pol({ disable: { webgpu: true, webgl: true } })).order)
      .toEqual(["poster"]);
  });
  it("goes straight to the poster for reduced motion and data saver", () => {
    const a = plan(pol({ reducedMotion: true }));
    expect(a.order).toEqual(["poster"]);
    expect(a.skipped.map((s) => s[1])).toEqual(["reduced motion",
      "reduced motion"]);
    expect(plan(pol({ saveData: true })).order).toEqual(["poster"]);
  });
  it("reads the switches from the address", () => {
    expect(disableFromSearch("?gpu=off")).toEqual(
      { webgpu: true, webgl: false });
    expect(disableFromSearch("?webgl=off&gpu=off")).toEqual(
      { webgpu: true, webgl: true });
    expect(disableFromSearch("")).toEqual({ webgpu: false, webgl: false });
  });
});

describe("the rules of the field", () => {
  it("starts every salt particle before the membrane", () => {
    const s = initialState(2000, 1.78, 1);
    for (let i = 0; i < 2000; i += 4)
      expect(s[i * 4]!).toBeLessThanOrEqual(MEMBRANE * 1.78 + 1e-6);
  });
  it("mirrors the start for right-to-left", () => {
    const s = initialState(400, 1.78, -1);
    for (let i = 0; i < 400; i += 4)
      expect(s[i * 4]!).toBeGreaterThanOrEqual(-MEMBRANE * 1.78 - 1e-6);
  });
  it("never lets salt through, and lets fresh water pass", () => {
    const n = 800, s = initialState(n, 1.78, 1);
    let passed = 0;
    for (let k = 0; k < 900; k++)
      for (let i = 0; i < n; i++) {
        step(s, i, frame({ t: k / 60 }));
        const past = s[i * 4]! > MEMBRANE * 1.78 + 1e-6;
        if (isSalt(i)) expect(past).toBe(false);
        else if (past) passed++;
      }
    expect(passed).toBeGreaterThan(1000);
  });
  it("flows the other way for right-to-left", () => {
    const n = 400, s = initialState(n, 1.78, -1);
    for (let k = 0; k < 300; k++)
      for (let i = 0; i < n; i++) step(s, i, frame({ dir: -1, t: k / 60 }));
    let vx = 0;
    for (let i = 1; i < n; i += 4) vx += s[i * 4 + 2]!;
    expect(vx).toBeLessThan(0);
  });
  it("pushes a particle away from the pointer", () => {
    const s = new Float32Array([0, 0, 0, 0]);
    step(s, 0, frame({ px: 0.1, py: 0, on: true, dt: 0.016 }));
    expect(s[2]!).toBeLessThan(0.3);
    const free = new Float32Array([0, 0, 0, 0]);
    step(free, 0, frame({ dt: 0.016 }));
    expect(s[2]!).toBeLessThan(free[2]!);
  });
  it("hashes into [0,1) and is stable", () => {
    for (let i = 0; i < 1000; i++) {
      const h = hash(i);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(1);
    }
    expect(hash(7)).toBe(hash(7));
  });
  it("packs nine floats for the shaders", () => {
    const u = pack(frame({ on: true }), 500, 900);
    expect(u.length).toBe(9);
    expect(u[6]).toBe(1);
    expect(u[7]).toBe(500);
    expect(u[8]).toBeCloseTo(3 / 900);
  });
});

describe("the three versions agree", () => {
  const constants = ["0.18", "0.34", "0.17", "0.05", "0.04", "0.45",
    "0.35", "3.0", "1.08", "0.15", "7919u", "747796405u", "277803737u"];
  it("share every constant of the rules", () => {
    for (const c of constants) {
      expect(COMPUTE, `WGSL ${c}`).toContain(c);
      expect(UPDATE_VS, `GLSL ${c}`).toContain(c);
    }
  });
  it("colour the three kinds the same way", () => {
    for (const c of ["0.30, 0.62, 0.82", "0.95, 0.66, 0.30",
      "0.45, 0.95, 1.0"]) {
      expect(RENDER).toContain(c);
      expect(DRAW_VS).toContain(c);
    }
  });
});

describe("the poster", () => {
  it("is deterministic, mirrors for RTL and stays small", () => {
    const a = posterSvg(), b = posterSvg();
    expect(a).toBe(b);
    expect(posterSvg({ rtl: true })).toContain("scale(-1 1)");
    expect(a).not.toContain("scale(-1 1)");
    expect(a.length).toBeLessThan(80000);
    expect(a).toContain("aria-hidden");
  });
  it("draws the dots it was asked for", () => {
    const n = (posterSvg({ dots: 120 }).match(/<circle/g) ?? []).length;
    expect(n).toBe(120);
  });
});
