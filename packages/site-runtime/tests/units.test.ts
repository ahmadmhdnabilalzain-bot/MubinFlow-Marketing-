import { describe, expect, it } from "vitest";
import {
  chooseTier, pixelRatioCap, smoothScrollAllowed, type Env,
} from "../src/capabilities";
import {
  effectiveMode, groupByTop, hasArabic, isCursive, splitGraphemes,
  splitWords,
} from "../src/split-text";
import { slideFrom } from "../src/reveal";
import { FRAGMENT, gradientCss } from "../src/shader-bg";
import { transitionCss } from "../src/transitions";
import { makeGlb } from "../scripts/make-glb";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1280, dpr: 2, ...o,
});

describe("fallback ladder", () => {
  it("uses the scene when everything allows", () => {
    expect(chooseTier(env(), true).tier).toBe("scene");
  });
  it("goes to the poster for reduced motion, even with video", () => {
    expect(chooseTier(env({ reducedMotion: true }), true).tier)
      .toBe("poster");
  });
  it("goes to the poster for data saver", () => {
    expect(chooseTier(env({ saveData: true }), true).tier).toBe("poster");
  });
  it("goes to video without WebGL, then to the poster without video", () => {
    expect(chooseTier(env({ webgl: false }), true).tier).toBe("video");
    expect(chooseTier(env({ webgl: false }), false).tier).toBe("poster");
  });
  it("steps down on low memory", () => {
    expect(chooseTier(env({ lowMemory: true }), true).tier).toBe("video");
  });
  it("always names a reason", () => {
    for (const w of [true, false]) {
      const why = chooseTier(env({ webgl: w }), false).reason;
      expect(why.length).toBeGreaterThan(0);
    }
  });
});

describe("smooth scroll and pixel ratio", () => {
  it("is off for reduced motion and for touch", () => {
    expect(smoothScrollAllowed(env())).toBe(true);
    expect(smoothScrollAllowed(env({ reducedMotion: true }))).toBe(false);
    expect(smoothScrollAllowed(env({ coarsePointer: true }))).toBe(false);
  });
  it("caps the pixel ratio lower on phones", () => {
    expect(pixelRatioCap(env({ dpr: 3 }))).toBe(2);
    expect(pixelRatioCap(env({ dpr: 3, width: 390 }))).toBe(1.5);
    expect(pixelRatioCap(env({ dpr: 1 }))).toBe(1);
  });
});

describe("text splitter rules", () => {
  const ar = "موقع هادئ يفتح بسرعة";
  it("sees Arabic and other joined scripts", () => {
    expect(hasArabic(ar)).toBe(true);
    expect(hasArabic("plain")).toBe(false);
    expect(isCursive("ܐ")).toBe(true);
  });
  it("never splits cursive text below the word", () => {
    expect(effectiveMode(ar, "chars")).toBe("words");
    expect(effectiveMode("Hello " + ar, "chars")).toBe("words");
    expect(effectiveMode("Hello", "chars")).toBe("chars");
    expect(effectiveMode(ar, "lines")).toBe("lines");
  });
  it("keeps words whole and graphemes whole", () => {
    expect(splitWords(ar).join(" ")).toBe(ar);
    expect(splitGraphemes("éa")).toHaveLength(2);
    expect(splitGraphemes("\u{1F44D}\u{1F3FD}x")).toHaveLength(2);
  });
  it("groups words into lines by their top", () => {
    expect(groupByTop([0, 0, 0, 24, 24, 48])).toEqual([[0, 1, 2], [3, 4], [5]]);
    expect(groupByTop([])).toEqual([]);
  });
});

describe("reveal direction", () => {
  it("mirrors in right-to-left", () => {
    expect(slideFrom("end", false, 20)).toEqual([20, 0]);
    expect(slideFrom("end", true, 20)).toEqual([-20, 0]);
    expect(slideFrom("start", true, 20)).toEqual([20, 0]);
    expect(slideFrom(undefined, true, 20)).toEqual([0, 20]);
  });
});

describe("shader, transitions, model", () => {
  it("has a CSS gradient for the fallback", () => {
    expect(gradientCss(["#111111", "#222222"])).toContain("#111111");
    expect(gradientCss(["#111111", "#222222", "#333333"])).toContain("#333");
    expect(FRAGMENT).toContain("gl_FragColor");
  });
  it("turns view transitions off for reduced motion", () => {
    expect(transitionCss(true)).toBe("");
    expect(transitionCss(false)).toContain("view-transition");
  });
  it("writes a valid GLB header and length", () => {
    const b = makeGlb();
    expect(b.toString("ascii", 0, 4)).toBe("glTF");
    expect(b.readUInt32LE(4)).toBe(2);
    expect(b.readUInt32LE(8)).toBe(b.length);
    expect(b.length % 4).toBe(0);
  });
});
