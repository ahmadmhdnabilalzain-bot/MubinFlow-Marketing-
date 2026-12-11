import { describe, expect, it } from "vitest";
import {
  clamp, damp, fitDistance, influence, mirrorX, pathPoint, rng,
  sectionProgress, withinBudget,
} from "../src/scenes/math";
import { scatter, shapePoints } from "../src/scenes/shapes";
import { chooseForm, FrameMeter, qualityFor } from "../src/scenes/form";
import { glassSettings } from "../src/scenes/glass";
import { DEFAULT_PATH } from "../src/scenes/camera-path";
import { BUDGET } from "../src/scenes/turntable";
import type { Env } from "../src/capabilities";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1280, dpr: 2, ...o,
});

describe("form choice", () => {
  it("is full on a desktop", () => {
    expect(chooseForm(env()).form).toBe("full");
  });
  it("is phone on a narrow or touch screen", () => {
    expect(chooseForm(env({ width: 390 })).form).toBe("phone");
    expect(chooseForm(env({ coarsePointer: true })).form).toBe("phone");
  });
  it("is still for reduced motion", () => {
    expect(chooseForm(env({ reducedMotion: true })).form).toBe("still");
  });
  it("is static without WebGL, on data saver and on low memory", () => {
    for (const o of [{ webgl: false }, { saveData: true },
      { lowMemory: true }]) {
      expect(chooseForm(env(o)).form).toBe("static");
    }
  });
  it("puts no WebGL before reduced motion", () => {
    const c = chooseForm(env({ webgl: false, reducedMotion: true }));
    expect(c.form).toBe("static");
  });
  it("always gives a reason", () => {
    expect(chooseForm(env({ saveData: true })).reason).not.toBe("");
  });
});

describe("quality and the frame budget", () => {
  it("is lighter on a phone", () => {
    const f = qualityFor("full", env()), p = qualityFor("phone", env());
    expect(p.particles).toBeLessThan(f.particles);
    expect(p.cells).toBeLessThan(f.cells);
    expect(p.dpr).toBeLessThanOrEqual(1.5);
    expect(p.budgetMs).toBeGreaterThan(0);
  });
  it("flags a window of slow frames, not one spike", () => {
    const m = new FrameMeter(6, 5, 0);
    m.record(40);
    expect(m.over()).toBe(false);
    for (let i = 0; i < 5; i++) m.record(9);
    expect(m.over()).toBe(true);
    for (let i = 0; i < 5; i++) m.record(2);
    expect(m.over()).toBe(false);
    m.reset();
    expect(m.average()).toBe(0);
  });
});

describe("maths", () => {
  it("clamps and damps toward the target without overshoot", () => {
    expect(clamp(5)).toBe(1);
    const a = damp(0, 1, 6, 0.016), b = damp(a, 1, 6, 0.016);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(damp(0, 1, 6, 10)).toBeLessThanOrEqual(1);
  });
  it("is deterministic for a seed", () => {
    expect(rng(3)()).toBe(rng(3)());
    expect(rng(3)()).not.toBe(rng(4)());
  });
  it("measures section progress over the scrollable travel", () => {
    expect(sectionProgress(0, 3000, 1000)).toBe(0);
    expect(sectionProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(sectionProgress(-9000, 3000, 1000)).toBe(1);
    expect(sectionProgress(500, 3000, 1000)).toBe(0);
  });
  it("runs a path through its points and clamps the ends", () => {
    expect(pathPoint(DEFAULT_PATH, 0)).toEqual(DEFAULT_PATH[0]);
    const end = pathPoint(DEFAULT_PATH, 1), last = DEFAULT_PATH.at(-1)!;
    end.forEach((v, i) => expect(v).toBeCloseTo(last[i]!, 6));
    expect(pathPoint(DEFAULT_PATH, 2)).toEqual(pathPoint(DEFAULT_PATH, 1));
    expect(pathPoint([], 0.5)).toEqual([0, 0, 0]);
    expect(pathPoint([[1, 2, 3]], 0.5)).toEqual([1, 2, 3]);
  });
  it("mirrors the sideways axis only for right-to-left", () => {
    expect(mirrorX([2, 1, 0], true)).toEqual([-2, 1, 0]);
    expect(mirrorX([2, 1, 0], false)).toEqual([2, 1, 0]);
  });
  it("fits a model: a narrow screen sits further back", () => {
    expect(fitDistance(1, 35, 0.5)).toBeGreaterThan(fitDistance(1, 35, 2));
  });
  it("refuses a model over the byte budget", () => {
    expect(withinBudget(BUDGET.full + 1, BUDGET.full)).toBe(false);
    expect(withinBudget(BUDGET.phone, BUDGET.full)).toBe(true);
    expect(withinBudget(null, 10)).toBe(true);
    expect(BUDGET.phone).toBeLessThan(BUDGET.full);
  });
  it("falls off from the pointer to the radius", () => {
    expect(influence(0, 0, 1)).toBe(1);
    expect(influence(1, 0, 1)).toBe(0);
    expect(influence(0.2, 0, 1)).toBeGreaterThan(influence(0.6, 0, 1));
  });
});

describe("shapes", () => {
  it("builds three numbers per point, the same each time", () => {
    for (const s of ["sphere", "ring", "cube", "helix"] as const) {
      const a = shapePoints(s, 200, 1), b = shapePoints(s, 200, 1);
      expect(a.length).toBe(600);
      expect(Array.from(a)).toEqual(Array.from(b));
      expect(a.every(Number.isFinite)).toBe(true);
    }
  });
  it("puts sphere points on the radius", () => {
    const a = shapePoints("sphere", 100, 2);
    for (let i = 0; i < 100; i++) {
      const r = Math.hypot(a[i * 3]!, a[i * 3 + 1]!, a[i * 3 + 2]!);
      expect(r).toBeCloseTo(2, 4);
    }
  });
  it("scatters inside the spread", () => {
    expect(scatter(50, 6).every((v) => Math.abs(v) <= 3)).toBe(true);
  });
});

describe("glass", () => {
  it("transmits on desktop and drops the extra pass on a phone", () => {
    expect(glassSettings("full").transmission).toBe(1);
    expect(glassSettings("phone").transmission).toBe(0);
    expect(glassSettings("phone").opacity).toBeLessThan(1);
  });
});
