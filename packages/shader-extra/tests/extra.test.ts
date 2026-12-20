// What does not need a browser: the five families, their schemas, unique
// ids, and that no code is copied from the library or from anyone else.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_SHADERS, marketingFragment, LOOP_SECONDS }
  from "@payroll/marketing-shader-library";
import { EXTRA_SHADERS, extraShaderById, extraShaderSchema,
  extraShaderDefaults, extraShaderNormalise } from "../src/index";

const FAMILIES = ["metaballs", "colour-panels", "dot-orbit",
  "pulsing-border", "gem-smoke"];
const pkg = path.resolve(__dirname, "..");

describe("the five extra families", () => {
  it("has exactly one shader for each family", () => {
    expect(EXTRA_SHADERS.map((s) => s.family).sort())
      .toEqual([...FAMILIES].sort());
  });
  it("has unique ids, none shared with the library", () => {
    const ids = EXTRA_SHADERS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const lib = new Set(MARKETING_SHADERS.map((s) => s.id));
    for (const id of ids) {
      expect(id).toMatch(/^[a-z]+(-[a-z]+)+$/);
      expect(lib.has(id)).toBe(false);
    }
  });
  it("keeps WebGL2, a shade() entry point and sane sliders", () => {
    for (const s of EXTRA_SHADERS) {
      expect(marketingFragment(s.body).startsWith("#version 300 es"))
        .toBe(true);
      expect(s.body).toContain("vec3 shade(vec2 p)");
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
  it("refuses an unknown id", () => {
    expect(() => extraShaderById("nope-nope")).toThrow(/no such/);
  });
});

describe("settings schema", () => {
  it("has colours, speed, scale, intensity, own slider, budget", () => {
    for (const s of EXTRA_SHADERS) {
      const keys = extraShaderSchema(s.id).controls.map((c) => c.key);
      expect(keys).toEqual(expect.arrayContaining(["colour0", "colour4",
        "speed", "scale", "intensity", s.extra.key, "maxDpr", "budget",
        "paused", "time"]));
    }
  });
  it("clamps ranges and refuses unknown keys and bad values", () => {
    for (const s of EXTRA_SHADERS) {
      const k = s.extra.key;
      expect(extraShaderNormalise(s.id, { [k]: 999 })[k])
        .toBe(s.extra.max);
      expect(extraShaderNormalise(s.id, { [k]: -999 })[k])
        .toBe(s.extra.min);
      expect(() => extraShaderNormalise(s.id, { nope: 1 }))
        .toThrow(/unknown setting/);
      expect(() => extraShaderNormalise(s.id, { colour0: "red" }))
        .toThrow(/bad value/);
      expect(extraShaderDefaults(s.id)[k]).toBe(s.extra.default);
    }
  });
});

describe("no copied code", () => {
  const chunks = (t: string) => t.split("\n").map((l) => l.trim())
    .filter((l) => l.length > 40);
  it("shares no long line of GLSL with the library", () => {
    const lib = new Set(MARKETING_SHADERS.flatMap((s) => chunks(s.body)));
    for (const s of EXTRA_SHADERS)
      for (const l of chunks(s.body)) expect(lib.has(l), l).toBe(false);
  });
  it("shares no GLSL body with the library or with each other", () => {
    const all = [...MARKETING_SHADERS, ...EXTRA_SHADERS]
      .map((s) => s.body);
    expect(new Set(all).size).toBe(all.length);
  });
  it("names no rival and carries no foreign licence", () => {
    const files = (d: string): string[] => readdirSync(d,
      { withFileTypes: true }).flatMap((e) => e.name === "node_modules"
      ? [] : e.isDirectory() ? files(path.join(d, e.name))
        : [path.join(d, e.name)]);
    for (const f of files(pkg).filter((x) => !x.endsWith("extra.test.ts")
      && /\.(ts|md|json)$/.test(x))) {
      const t = readFileSync(f, "utf8");
      expect(t, f).not.toMatch(/paper-design|horizonx|unicorn/i);
      expect(t, f).not.toMatch(/MIT License|Apache License|GPL/);
    }
    expect(readFileSync(path.join(pkg, "LICENCE.md"), "utf8"))
      .toContain("CC0 1.0");
    expect(existsSync(path.join(pkg, "README.md"))).toBe(true);
  });
});
