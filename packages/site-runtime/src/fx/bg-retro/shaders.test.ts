import { describe, expect, it } from "vitest";
import { bayer } from "../../web-b/post/dither";
import {
  CRT_FRAGMENT, DITHER_FRAGMENT, FRAGMENTS, GLYPH_FRAGMENT, RADAR_FRAGMENT,
  bayerGlsl, RETRO_KINDS,
} from "./index";

describe("the four fragment shaders", () => {
  it("are all registered and are WebGL2 programs with one main", () => {
    expect(Object.keys(FRAGMENTS).sort()).toEqual([...RETRO_KINDS].sort());
    for (const src of [CRT_FRAGMENT, RADAR_FRAGMENT, GLYPH_FRAGMENT,
      DITHER_FRAGMENT]) {
      expect(src.startsWith("#version 300 es")).toBe(true);
      expect(src.match(/void main\(/g)).toHaveLength(1);
      expect(src).toContain("out vec4 o;");
    }
  });
  it("move only with the loop angle, never with a free clock", () => {
    for (const src of Object.values(FRAGMENTS)) {
      expect(src).toContain("u_a");
      expect(src).not.toMatch(/u_t\b|u_time|iTime|\bt\s*\*\s*u_a/);
    }
  });
  it("use u_a only in whole multiples, so a lap leaves no seam", () => {
    for (const src of Object.values(FRAGMENTS)) {
      const body = src.slice(src.indexOf("void main"));
      for (const m of body.matchAll(/(\d*\.?\d*)\*?u_a/g)) {
        const k = m[1] === "" ? 1 : Number(m[1]);
        if (!Number.isNaN(k)) expect(Number.isInteger(k)).toBe(true);
      }
    }
  });
});

describe("the dither matrix", () => {
  it("is the post chain's own Bayer table, all 64 ranks once", () => {
    const glsl = bayerGlsl(8);
    const vals = [...glsl.matchAll(/\d\.\d{6}/g)].map((m) => Number(m[0]));
    expect(vals).toHaveLength(64);
    const t = bayer(8);
    vals.forEach((v, i) => expect(v).toBeCloseTo(t.data[i]!, 5));
    expect(new Set(vals).size).toBe(64);
    expect(DITHER_FRAGMENT).toContain(glsl);
  });
});
