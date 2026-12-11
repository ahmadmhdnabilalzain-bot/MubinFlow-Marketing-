import { describe, expect, it } from "vitest";
import type { Env } from "../src/capabilities";
import {
  Budget, allowedAxes, chooseForm, clipPath, cloneCount, coverRect,
  counterValue, crossProgress, fontVariation, formatNumber, frameIndex,
  marqueeDuration, marqueeKeyframes, nearest, pickFrames, pinLength,
  pinProgress, sectionHeight, trackOffset, variableFontCss, waveWeights,
} from "../src/scroll";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1280, dpr: 2, ...o,
});

describe("form choice", () => {
  it("is full on a desktop, phone on touch or narrow, still on request", () => {
    expect(chooseForm(env())).toBe("full");
    expect(chooseForm(env({ coarsePointer: true }))).toBe("phone");
    expect(chooseForm(env({ width: 390 }))).toBe("phone");
    expect(chooseForm(env({ reducedMotion: true }))).toBe("still");
    expect(chooseForm(env({ saveData: true }))).toBe("still");
  });
  it("does not depend on WebGL", () => {
    expect(chooseForm(env({ webgl: false }))).toBe("full");
  });
  it("shortens a pin on phones and drops it when still", () => {
    expect(pinLength("full", 4)).toBe(4);
    expect(pinLength("phone", 4)).toBe(1.6);
    expect(pinLength("still", 4)).toBe(1);
  });
});

describe("pin and horizontal travel", () => {
  it("runs 0 to 1 across the pinned height", () => {
    expect(pinProgress(0, 3000, 1000)).toBe(0);
    expect(pinProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(pinProgress(-5000, 3000, 1000)).toBe(1);
    expect(pinProgress(200, 3000, 1000)).toBe(0);
    expect(pinProgress(0, 900, 1000)).toBe(0);
  });
  it("crosses the viewport from entry to exit", () => {
    expect(crossProgress(1000, 200, 1000)).toBe(0);
    expect(crossProgress(-200, 200, 1000)).toBe(1);
  });
  it("slides left in LTR and right in RTL, never past the end", () => {
    expect(trackOffset(0.5, 3000, 1000, false)).toBe(-1000);
    expect(trackOffset(0.5, 3000, 1000, true)).toBe(1000);
    expect(trackOffset(2, 3000, 1000, false)).toBe(-2000);
    expect(trackOffset(1, 800, 1000, false)).toBe(-0);
  });
  it("sizes the section so scroll covers the travel", () => {
    expect(sectionHeight(3000, 1000, 800)).toBe(2800);
    expect(sectionHeight(500, 1000, 800)).toBe(800);
  });
});

describe("image sequence", () => {
  it("maps progress to frames within range", () => {
    expect(frameIndex(0, 120)).toBe(0);
    expect(frameIndex(1, 120)).toBe(119);
    expect(frameIndex(0.5, 120)).toBe(60);
    expect(frameIndex(-1, 10)).toBe(0);
    expect(frameIndex(0.5, 0)).toBe(0);
  });
  it("halves the frames for phones but keeps first and last", () => {
    const f = pickFrames(11, 2);
    expect(f).toEqual([0, 2, 4, 6, 8, 10]);
    expect(pickFrames(10, 2).at(-1)).toBe(9);
    expect(pickFrames(0, 2)).toEqual([]);
  });
  it("falls back to the nearest loaded frame", () => {
    expect(nearest([0, 10, 20], 13)).toBe(10);
    expect(nearest([], 5)).toBe(0);
  });
  it("covers the canvas without stretching", () => {
    const r = coverRect(200, 100, 100, 100);
    expect(r.h).toBe(100);
    expect(r.w).toBe(200);
    expect(r.x).toBe(-50);
    expect(coverRect(0, 0, 50, 40)).toEqual({ x: 0, y: 0, w: 50, h: 40 });
  });
});

describe("counter", () => {
  it("eases to the target and rounds", () => {
    expect(counterValue(0, 0, 100, 0)).toBe(0);
    expect(counterValue(1, 0, 100, 0)).toBe(100);
    expect(counterValue(1, 0, 4.567, 1)).toBe(4.6);
    expect(counterValue(0.5, 0, 100, 0)).toBeGreaterThan(50);
  });
  it("keeps Western digits in Arabic unless native is asked", () => {
    expect(formatNumber(1234, "ar", 0)).toBe("1,234");
    expect(formatNumber(1234, "ar-EG", 0, "native")).not.toMatch(/[0-9]/);
    expect(formatNumber(3.5, "en", 2)).toBe("3.50");
  });
});

describe("clip reveal", () => {
  it("starts hidden and ends shown", () => {
    expect(clipPath("up", 0, false)).toBe("inset(100% 0 0 0)");
    expect(clipPath("up", 1, false)).toBe("inset(0% 0 0 0)");
    expect(clipPath("circle", 0, false)).toBe("circle(0% at 50% 50%)");
  });
  it("opens from the start edge, which flips in RTL", () => {
    expect(clipPath("start", 0, false)).toBe("inset(0 100% 0 0)");
    expect(clipPath("start", 0, true)).toBe("inset(0 0 0 100%)");
    expect(clipPath("end", 0, false)).toBe("inset(0 0 0 100%)");
    expect(clipPath("end", 0, true)).toBe("inset(0 100% 0 0)");
  });
});

describe("marquee", () => {
  it("clones enough to fill the view", () => {
    expect(cloneCount(500, 1200)).toBe(3);
    expect(cloneCount(2000, 1200)).toBe(1);
    expect(cloneCount(0, 1200)).toBe(0);
  });
  it("takes content width over speed seconds", () => {
    expect(marqueeDuration(600, 60)).toBe(10);
    expect(marqueeDuration(600, 0)).toBe(0);
  });
  it("drifts left in LTR, right in RTL, and reverses on request", () => {
    expect(marqueeKeyframes(600, false, false)[1]!.transform)
      .toBe("translateX(-600px)");
    expect(marqueeKeyframes(600, true, false)[1]!.transform)
      .toBe("translateX(600px)");
    expect(marqueeKeyframes(600, false, true)[1]!.transform)
      .toBe("translateX(600px)");
  });
});

describe("kinetic and variable type", () => {
  it("moves the heavy part along the words", () => {
    const a = waveWeights(5, 0.2, 300, 800);
    const b = waveWeights(5, 0.8, 300, 800);
    expect(a.indexOf(Math.max(...a))).toBeLessThan(
      b.indexOf(Math.max(...b)));
    expect(Math.min(...a)).toBeGreaterThanOrEqual(300);
    expect(Math.max(...a)).toBeLessThanOrEqual(800);
  });
  it("writes font variation settings and one font-face", () => {
    expect(fontVariation({ wght: 600, wdth: 90 }))
      .toBe('"wght" 600, "wdth" 90');
    expect(variableFontCss("Fam", "/f.woff2", 300, 800))
      .toContain("font-weight:300 800;font-display:swap");
  });
  it("keeps only weight for joined scripts", () => {
    const axes = { wght: 700, wdth: 80 };
    expect(allowedAxes(false, axes)).toEqual(axes);
    expect(allowedAxes(true, axes)).toEqual({ wght: 700 });
    expect(allowedAxes(true, { wdth: 80 })).toEqual({});
  });
});

describe("frame budget", () => {
  it("reports over budget only after enough slow frames", () => {
    const b = new Budget(6);
    for (let i = 0; i < 4; i++) b.record(20);
    expect(b.over).toBe(false);
    b.record(20);
    expect(b.over).toBe(true);
    for (let i = 0; i < 30; i++) b.record(1);
    expect(b.over).toBe(false);
  });
});
