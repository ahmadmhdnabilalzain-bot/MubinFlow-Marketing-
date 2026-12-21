// What does not need a browser: the settings, the phone budget, the
// assembled GLSL, and that no code is copied from anyone else.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MATERIAL_IDS, PHONE_PIXELS, SHAPE_IDS, SOLID_CONTROLS,
  budgetDpr, budgetSize, solidDefaults, solidFragment, solidNormalise }
  from "../src/index";

const pkg = path.resolve(__dirname, "..");

describe("settings", () => {
  it("has the seven shapes and five materials, with defaults", () => {
    expect(SHAPE_IDS).toHaveLength(7);
    expect(MATERIAL_IDS).toHaveLength(5);
    const d = solidDefaults();
    expect(d["shape"]).toBe("sphere");
    expect(d["material"]).toBe("clay");
    for (const k of ["twist", "bend", "taper"]) expect(d[k]).toBe(0);
  });
  it("clamps numbers and refuses unknown keys and bad values", () => {
    expect(solidNormalise({ twist: 99 })["twist"]).toBe(3);
    expect(solidNormalise({ taper: -99 })["taper"]).toBe(-0.8);
    expect(solidNormalise({ colour1: "#ABCDEF" })["colour1"])
      .toBe("#abcdef");
    expect(() => solidNormalise({ nope: 1 })).toThrow(/unknown setting/);
    expect(() => solidNormalise({ shape: "cube" })).toThrow(/bad value/);
    expect(() => solidNormalise({ colour0: "red" })).toThrow(/bad value/);
    expect(() => solidNormalise({ spin: "fast" })).toThrow(/bad value/);
    expect(() => solidNormalise({ transparent: 1 })).toThrow(/bad value/);
    expect(() => solidNormalise(null)).toThrow(/object/);
  });
  it("keeps every control's default inside its own range", () => {
    for (const c of SOLID_CONTROLS) {
      if (c.kind === "range") {
        expect(c.default).toBeGreaterThanOrEqual(c.min);
        expect(c.default).toBeLessThanOrEqual(c.max);
      }
      if (c.kind === "choice") expect(c.options).toContain(c.default);
    }
    expect(new Set(SOLID_CONTROLS.map((c) => c.key)).size)
      .toBe(SOLID_CONTROLS.length);
  });
});

describe("phone budget", () => {
  it("caps the rendered pixels on a dense phone screen", () => {
    const s = budgetSize(390, 844, 3, 2);
    expect(s.width * s.height).toBeLessThanOrEqual(PHONE_PIXELS);
    expect(s.dpr).toBeLessThan(2);
  });
  it("stays at or under the cap after rounding, for every screen", () => {
    // 390 x 844 at ratio 3 rounded up to 527 x 1140 = 600 780 pixels.
    expect(budgetSize(390, 844, 3, 2)).toMatchObject({ width: 526,
      height: 1139 });
    for (const [w, h] of [[390, 844], [393, 852], [412, 915], [360, 780],
      [430, 932], [375, 667], [320, 568], [768, 1024]]) {
      for (const d of [2, 2.625, 3, 3.5]) {
        const s = budgetSize(w!, h!, d, 4);
        expect(s.width * s.height, `${w}x${h} at ${d}`)
          .toBeLessThanOrEqual(PHONE_PIXELS);
      }
    }
  });
  it("keeps a canvas inside the budget as it was, rounded to nearest", () => {
    expect(budgetSize(100, 100, 1.5, 2)).toMatchObject({ width: 150,
      height: 150 });
    expect(budgetSize(333, 501, 1.25, 2)).toMatchObject({ width: 416,
      height: 626 });
  });
  it("never goes above the screen's ratio or the setting's cap", () => {
    expect(budgetDpr(100, 100, 1, 2)).toBe(1);
    expect(budgetDpr(100, 100, 3, 1.5)).toBe(1.5);
    expect(budgetDpr(100000, 100000, 3, 2)).toBe(0.5);
  });
});

describe("the assembled shader", () => {
  it("is WebGL2 for all 35 pairs, with its shape and its material",
    () => {
    for (const s of SHAPE_IDS) for (const m of MATERIAL_IDS) {
      const f = solidFragment(s, m);
      expect(f.startsWith("#version 300 es")).toBe(true);
      expect(f).toContain("float shp(vec3 p)");
      expect(f).toContain("vec3 shadeMat(");
      expect(f).toContain("warp(p*R/u_size)");
    }
  });
  it("compiles in only the chosen material", () => {
    expect(solidFragment("sphere", "glass")).toContain("refract(");
    expect(solidFragment("sphere", "clay")).not.toContain("refract(");
    expect(solidFragment("sphere", "matcap")).toContain("u_matcap");
    expect(solidFragment("sphere", "clay")).not.toContain("u_matcap)");
  });
  it("keeps every line within 80 characters", () => {
    for (const s of SHAPE_IDS) for (const m of MATERIAL_IDS)
      for (const line of solidFragment(s, m).split("\n"))
        expect(line.length).toBeLessThanOrEqual(80);
  });
});

describe("no copied code", () => {
  it("names no rival and carries no foreign licence", () => {
    const files = (d: string): string[] => readdirSync(d,
      { withFileTypes: true }).flatMap((e) => e.name === "node_modules"
      ? [] : e.isDirectory() ? files(path.join(d, e.name))
        : [path.join(d, e.name)]);
    for (const f of files(pkg).filter((x) => !x.endsWith("solids.test.ts")
      && /\.(ts|md|json)$/.test(x))) {
      const t = readFileSync(f, "utf8");
      expect(t, f).not.toMatch(/paper-design|horizonx|unicorn|shadertoy/i);
      expect(t, f).not.toMatch(/MIT License|Apache License|GPL/);
    }
    expect(readFileSync(path.join(pkg, "LICENCE.md"), "utf8"))
      .toContain("CC0 1.0");
    expect(existsSync(path.join(pkg, "README.md"))).toBe(true);
  });
});
