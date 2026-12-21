import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { MARKETING_SHADERS, marketingShaderById,
  marketingShaderSchema, marketingShaderDefaults,
  marketingShaderNormalise, marketingLoopAngle, marketingFragment,
  marketingShaderCatalogue, MarketingShader, LOOP_SECONDS }
  from "../src/index";

const FAMILIES = ["sky", "aurora", "water", "fabric", "vortex", "light",
  "pattern", "solid", "particles", "lines", "ripples", "waves"];

describe("the library", () => {
  it("holds at least 30 shaders with unique ids", () => {
    expect(MARKETING_SHADERS.length).toBeGreaterThanOrEqual(30);
    const ids = MARKETING_SHADERS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)+$/);
  });
  it("covers every family", () => {
    for (const f of FAMILIES)
      expect(MARKETING_SHADERS.some((s) => s.family === f)).toBe(true);
  });
  it("gives each shader five hex colours and a sane extra range", () => {
    for (const s of MARKETING_SHADERS) {
      expect(s.colours).toHaveLength(5);
      for (const c of s.colours) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
      const e = s.extra;
      expect(e.min).toBeLessThan(e.max);
      expect(e.default).toBeGreaterThanOrEqual(e.min);
      expect(e.default).toBeLessThanOrEqual(e.max);
      expect(s.stillAt).toBeGreaterThanOrEqual(0);
      expect(s.stillAt).toBeLessThan(LOOP_SECONDS);
    }
  });
  it("keeps every shader on WebGL2 and a shade() entry point", () => {
    for (const s of MARKETING_SHADERS) {
      const f = marketingFragment(s.body);
      expect(f.startsWith("#version 300 es")).toBe(true);
      expect(s.body).toContain("vec3 shade(vec2 p)");
    }
  });
  it("refuses an unknown id", () => {
    expect(() => marketingShaderById("nope-nope")).toThrow(/no such/);
  });
});

describe("settings schema (the editor's control shape)", () => {
  it("lists colours, speed, scale, intensity, own slider, budget", () => {
    const s = marketingShaderSchema("curtain-aurora");
    const keys = s.controls.map((c) => c.key);
    expect(keys).toEqual(expect.arrayContaining(["colour0", "colour4",
      "speed", "scale", "intensity", "ripple", "maxDpr", "budget",
      "paused", "time"]));
    for (const c of s.controls)
      expect(["colour", "range", "toggle"]).toContain(c.kind);
  });
  it("marks only the preview controls as not exported", () => {
    for (const sh of MARKETING_SHADERS) {
      const off = marketingShaderSchema(sh).controls
        .filter((c) => !c.exported).map((c) => c.key).sort();
      expect(off).toEqual(["paused", "time"]);
    }
  });
  it("defaults to the shader's own colours", () => {
    const d = marketingShaderDefaults(marketingShaderSchema("dawn-sky"));
    expect(d["colour3"]).toBe(marketingShaderById("dawn-sky").colours[3]);
  });
  it("clamps ranges into their limits", () => {
    const sc = marketingShaderSchema("dawn-sky");
    const n = marketingShaderNormalise(sc,
      { speed: 99, scale: -4, intensity: 0.5, cloud: 7 });
    expect(n["speed"]).toBe(2);
    expect(n["scale"]).toBe(0.5);
    expect(n["intensity"]).toBe(0.5);
    expect(n["cloud"]).toBe(1);
  });
  it("lower-cases colours and rejects bad ones", () => {
    const sc = marketingShaderSchema("dawn-sky");
    expect(marketingShaderNormalise(sc, { colour0: "#ABCDEF" })["colour0"])
      .toBe("#abcdef");
    expect(() => marketingShaderNormalise(sc, { colour0: "red" }))
      .toThrow(/bad value/);
  });
  it("rejects unknown keys, wrong types and non-objects", () => {
    const sc = marketingShaderSchema("dawn-sky");
    expect(() => marketingShaderNormalise(sc, { bogus: 1 }))
      .toThrow(/unknown setting/);
    expect(() => marketingShaderNormalise(sc, { speed: "fast" }))
      .toThrow(/bad value/);
    expect(() => marketingShaderNormalise(sc, { budget: 1 }))
      .toThrow(/bad value/);
    expect(() => marketingShaderNormalise(sc, [])).toThrow();
    expect(() => marketingShaderNormalise(sc, null)).toThrow();
    expect(() => marketingShaderNormalise(sc, { speed: NaN }))
      .toThrow(/bad value/);
  });
});

describe("loop and catalogue", () => {
  it("closes the loop angle at 12 s and scales with speed", () => {
    expect(marketingLoopAngle(12, 1)).toBeCloseTo(Math.PI * 2);
    expect(marketingLoopAngle(6, 2)).toBeCloseTo(Math.PI * 2);
    expect(marketingLoopAngle(5, 0)).toBe(0);
  });
  it("makes a catalogue row for every shader, CC0 and WebGL2", () => {
    const rows = marketingShaderCatalogue();
    expect(rows).toHaveLength(MARKETING_SHADERS.length);
    for (const r of rows) {
      expect(r.licence).toBe("CC0-1.0");
      expect(r.stack).toContain("WebGL2");
      expect(r.cover).toBe(`lab/w-shader-library/covers/${r.id}.webp`);
      expect(r.loopSeconds).toBe(12);
    }
  });
});

describe("the React component", () => {
  it("renders a labelled canvas that a reader can name", () => {
    const html = renderToString(createElement(MarketingShader,
      { id: "dawn-sky" }));
    expect(html).toContain("<canvas");
    expect(html).toContain('role="img"');
    expect(html).toContain(marketingShaderById("dawn-sky").about);
  });
  it("takes a custom label", () => {
    const html = renderToString(createElement(MarketingShader,
      { id: "dawn-sky", label: "Morning sky" }));
    expect(html).toContain('aria-label="Morning sky"');
  });
});
