import { describe, expect, it } from "vitest";
import { BLEND_MODES, blendChannel, blendIndex, composite }
  from "../src/index";
import { BLEND_GLSL } from "../src/blend";

describe("blend modes", () => {
  it("has thirteen modes, each with a shader branch", () => {
    expect(BLEND_MODES).toHaveLength(13);
    for (const m of BLEND_MODES) expect(blendIndex(m)).toBeGreaterThan(-1);
    expect(BLEND_GLSL).toContain("float bl(int m");
  });
  it("matches the W3C values on known inputs", () => {
    expect(blendChannel("normal", 0.3, 0.8)).toBe(0.8);
    expect(blendChannel("multiply", 0.5, 0.5)).toBe(0.25);
    expect(blendChannel("screen", 0.5, 0.5)).toBe(0.75);
    expect(blendChannel("overlay", 0.25, 0.8)).toBeCloseTo(0.4);
    expect(blendChannel("darken", 0.2, 0.9)).toBe(0.2);
    expect(blendChannel("lighten", 0.2, 0.9)).toBe(0.9);
    expect(blendChannel("difference", 0.2, 0.9)).toBeCloseTo(0.7);
    expect(blendChannel("exclusion", 0.5, 0.5)).toBe(0.5);
    expect(blendChannel("add", 0.7, 0.6)).toBe(1);
    expect(blendChannel("color-dodge", 0.25, 0.5)).toBeCloseTo(0.5);
    expect(blendChannel("color-burn", 0.75, 0.5)).toBeCloseTo(0.5);
    expect(blendChannel("hard-light", 0.5, 0.25)).toBeCloseTo(0.25);
    expect(blendChannel("soft-light", 0.5, 0.5)).toBeCloseTo(0.5);
  });
  it("every mode stays inside 0 to 1", () => {
    for (const m of BLEND_MODES)
      for (const b of [0, 0.2, 0.5, 1]) for (const s of [0, 0.4, 1]) {
        const v = blendChannel(m, b, s);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
  });
});

describe("compositing with alpha and opacity", () => {
  const blue: [number, number, number, number] = [0, 0, 1, 1];
  it("an opaque normal layer covers what is below", () => {
    expect(composite("normal", blue, [1, 0, 0, 1])).toEqual([1, 0, 0, 1]);
  });
  it("opacity mixes the two", () => {
    const [r, , b, a] = composite("normal", blue, [1, 0, 0, 1], 0.5);
    expect(r).toBeCloseTo(0.5); expect(b).toBeCloseTo(0.5);
    expect(a).toBe(1);
  });
  it("a transparent layer changes nothing", () => {
    expect(composite("multiply", blue, [1, 0, 0, 0])).toEqual(blue);
  });
  it("multiply of grey over red darkens it", () => {
    const [r, g, b] = composite("multiply", [1, 0, 0, 1],
      [0.5, 0.5, 0.5, 1]);
    expect([r, g, b]).toEqual([0.5, 0, 0]);
  });
  it("a layer over nothing keeps its own colour", () => {
    expect(composite("multiply", [0, 0, 0, 0], [0.2, 0.4, 0.6, 1]))
      .toEqual([0.2, 0.4, 0.6, 1]);
  });
});
