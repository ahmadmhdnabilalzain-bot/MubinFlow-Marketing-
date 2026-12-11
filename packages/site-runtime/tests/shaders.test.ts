import { describe, expect, it } from "vitest";
import {
  SHADERS, TIERS, buildFragment, fallbackCss, fallbackSvg, materialSource,
  planPost, shaderById, tierFor, uniformName,
} from "../src/shaders";
import { canvasSize } from "../src/shaders/pass";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390, dpr: 3 };

describe("the library", () => {
  it("holds the eleven shaders the brief names, each once", () => {
    const ids = SHADERS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ["flow-field", "fluid-gradient", "chromatic", "lens",
      "grain", "halftone", "iridescent", "holographic", "dissolve", "wipe",
      "ripple"]) expect(shaderById(id)).toBeDefined();
  });

  it.each(SHADERS.map((s) => [s.id, s] as const))(
    "%s: has uniforms with in-range defaults, a fallback and a still time",
    (_id, s) => {
      expect(s.fallback.stops.length).toBeGreaterThan(1);
      expect(fallbackCss(s.fallback)).toMatch(/^linear-gradient\(/);
      expect(fallbackSvg(s.fallback)).toContain("data:image/svg+xml");
      expect(s.stillTime).toBeGreaterThanOrEqual(0);
      expect(s.glsl).toContain("vec4 shade(vec2 uv)");
      for (const [k, d] of Object.entries(s.uniforms)) {
        const def = d as typeof s.uniforms[string];
        const n = { float: 1, vec2: 2, vec3: 3, vec4: 4 }[def.type];
        expect(def.value.length, k).toBe(n);
        expect(def.note.length, k).toBeGreaterThan(2);
        if (def.min !== undefined && def.max !== undefined) {
          expect(def.value[0]!, k).toBeGreaterThanOrEqual(def.min);
          expect(def.value[0]!, k).toBeLessThanOrEqual(def.max);
        }
      }
    });

  it.each(SHADERS.map((s) => [s.id, s] as const))(
    "%s: every uniform it declares is used by the GLSL", (_id, s) => {
      for (const k of Object.keys(s.uniforms)) {
        expect(s.glsl, k).toContain(uniformName(k));
      }
      const frag = buildFragment(s, "full");
      expect(frag).toContain("void main()");
      expect(frag).not.toMatch(/\bgl_FragColor\b.*\bgl_FragColor\b/);
    });
});

describe("tiers", () => {
  it("phone gets fewer octaves in the GLSL and a smaller canvas", () => {
    const s = shaderById("flow-field")!;
    expect(buildFragment(s, "full")).toContain("#define OCT 4");
    expect(buildFragment(s, "phone")).toContain("#define OCT 2");
    expect(tierFor(DESK)).toBe("full");
    expect(tierFor(PHONE)).toBe("phone");
    expect(tierFor({ ...DESK, lowMemory: true })).toBe("phone");
    const [pw, ph] = canvasSize(390, 800, PHONE, "phone");
    expect(pw * ph).toBeLessThanOrEqual(TIERS.phone.maxPixels);
    const [dw, dh] = canvasSize(2560, 1440, DESK, "full");
    expect(dw * dh).toBeLessThanOrEqual(TIERS.full.maxPixels + 5000);
  });
});

describe("static forms", () => {
  it("makes a CSS gradient and an SVG with every stop", () => {
    const f = shaderById("fluid-gradient")!.fallback;
    expect(fallbackCss(f)).toBe(
      "linear-gradient(135deg, #12306b, #6a3df0, #f2557f, #ffb86b)");
    const svg = decodeURIComponent(fallbackSvg(f));
    for (const c of f.stops) expect(svg).toContain(c);
  });
});

describe("material source", () => {
  it("builds uniforms for a Three.js raw material, hex allowed", () => {
    const m = materialSource(shaderById("iridescent")!, "full",
      { base: "#ff0000" });
    expect(m.uniforms["uBase"]!.value).toEqual([1, 0, 0]);
    expect(m.uniforms["uShift"]!.value).toBe(1.3);
    expect(m.vertexShader).toContain("normalMatrix");
    expect(m.fragmentShader).toContain("uBase");
  });
});

describe("post plan", () => {
  it("gives a desktop bloom and depth of field", () => {
    const p = planPost(DESK, { bloom: true, dof: true })!;
    expect(p.bloom).not.toBeNull();
    expect(p.dof).not.toBeNull();
    expect(p.bloomScale).toBe(1);
    expect(p.still).toBe(false);
  });
  it("drops depth of field and halves bloom on a phone", () => {
    const p = planPost(PHONE, { bloom: true, dof: true })!;
    expect(p.dof).toBeNull();
    expect(p.bloomScale).toBe(0.5);
    expect(p.bloom!.strength).toBeLessThan(0.8);
  });
  it("is still for reduced motion and absent without WebGL", () => {
    expect(planPost({ ...DESK, reducedMotion: true }, { bloom: true })!
      .still).toBe(true);
    expect(planPost({ ...DESK, webgl: false }, { bloom: true })).toBeNull();
    expect(planPost({ ...DESK, saveData: true }, { bloom: true }))
      .toBeNull();
  });
});
