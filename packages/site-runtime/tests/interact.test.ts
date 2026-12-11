import { describe, expect, it } from "vitest";
import {
  clamp, damp, formatPercent, magnetPull, progressOf, tiltAngles,
} from "../src/interact/math";
import { makeBudget } from "../src/interact/budget";
import { cursorWanted } from "../src/interact/cursor";
import { distortWanted } from "../src/interact/hover-distort";
import { tiltWanted } from "../src/interact/tilt";
import { pageTransitionCss, slideSign } from "../src/interact/page-transition";
import { TONES, peakGain } from "../src/interact/sound";
import type { Env } from "../src/capabilities";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1280, dpr: 2, ...o,
});
const box = { left: 100, top: 100, width: 100, height: 40 };

describe("math", () => {
  it("clamps and damps toward the target", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(damp(0, 10, 0, 50)).toBe(0);
    expect(damp(0, 10, 50, 50)).toBeCloseTo(5);
    expect(damp(0, 10, 5000, 50)).toBeCloseTo(10);
  });
  it("pulls a magnet toward the pointer, nothing when far", () => {
    const near = magnetPull({ x: 170, y: 120 }, box, 60, 0.35);
    expect(near.x).toBeGreaterThan(0);
    expect(near.x).toBeLessThan(20);
    expect(magnetPull({ x: 900, y: 900 }, box, 60, 0.35))
      .toEqual({ x: 0, y: 0 });
    expect(magnetPull({ x: 150, y: 120 }, box, 60, 0.35))
      .toEqual({ x: 0, y: 0 });
  });
  it("tips a card toward the pointer and is flat at the centre", () => {
    const c = tiltAngles({ x: 150, y: 120 }, box, 8);
    expect(Math.abs(c.x)).toBe(0);
    expect(Math.abs(c.y)).toBe(0);
    expect(tiltAngles({ x: 200, y: 120 }, box, 8).y).toBe(8);
    expect(tiltAngles({ x: 150, y: 100 }, box, 8).x).toBe(8);
    expect(tiltAngles({ x: 9999, y: -9999 }, box, 8).y).toBe(8);
  });
  it("measures progress and treats nothing to load as done", () => {
    expect(progressOf(1, 4)).toBe(0.25);
    expect(progressOf(0, 0)).toBe(1);
    expect(progressOf(9, 4)).toBe(1);
  });
  it("shows percentages in the page's own digits", () => {
    expect(formatPercent(0.5, "en")).toBe("50%");
    expect(formatPercent(0.5, "ar", true)).not.toMatch(/[0-9]/);
    expect(formatPercent(0.5, "ar")).toMatch(/50/);
    expect(formatPercent(2, "en")).toBe("100%");
    expect(formatPercent(0.5, "not a locale!!")).toBe("50%");
  });
});

describe("frame budget", () => {
  it("is slow only when most of a full window runs over", () => {
    const b = makeBudget(4, 10);
    for (let i = 0; i < 9; i++) b.record(9);
    expect(b.tooSlow()).toBe(false);
    b.record(9);
    expect(b.tooSlow()).toBe(true);
    b.reset();
    for (let i = 0; i < 10; i++) b.record(1);
    expect(b.tooSlow()).toBe(false);
    expect(b.over()).toBe(0);
  });
});

describe("four forms", () => {
  it("reduced motion and touch screens get no custom cursor or tilt", () => {
    for (const e of [env({ reducedMotion: true }),
      env({ coarsePointer: true })]) {
      expect(cursorWanted(e)).toBe(false);
      expect(tiltWanted(e)).toBe(false);
      expect(distortWanted(e)).toBe(false);
    }
    expect(cursorWanted(env())).toBe(true);
  });
  it("needs WebGL for the image distortion", () => {
    expect(distortWanted(env({ webgl: false }))).toBe(false);
    expect(distortWanted(env())).toBe(true);
  });
  it("slides the other way in right-to-left", () => {
    expect(slideSign("forward", false)).toBe(-1);
    expect(slideSign("forward", true)).toBe(1);
    expect(slideSign("back", false)).toBe(1);
    expect(slideSign("back", true)).toBe(-1);
    expect(pageTransitionCss(true)).not.toBe(pageTransitionCss(false));
    expect(pageTransitionCss(false)).toContain("prefers-reduced-motion");
  });
  it("keeps tone gains quiet and valid", () => {
    for (const t of Object.values(TONES)) {
      expect(peakGain(t, 1)).toBeLessThanOrEqual(0.2);
      expect(peakGain(t, 0)).toBeGreaterThan(0);
    }
  });
});
