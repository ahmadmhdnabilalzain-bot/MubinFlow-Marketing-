import { describe, expect, it } from "vitest";
import { bindClock, bindSceneToShader, createSceneVariables }
  from "../src/index";
import { bindFaults, defsFromBlock, variantsFromBlock }
  from "../src/variables-block";

const vars = [
  { name: "tint", kind: "colour", min: 0, max: 1, default: 0,
    colour: "#AA8855" },
  { name: "glow", kind: "number", min: 0, max: 2, default: 1 },
  { name: "calm", kind: "boolean", min: 0, max: 1, default: 0 }];
const variants = [{ name: "night", set: [
  { variable: "tint", value: "#112233" },
  { variable: "glow", value: "0.4" }, { variable: "calm", value: "true" }] }];

describe("scene-variables block: colour and variants", () => {
  it("a colour variable holds its colour and a variant sets several", () => {
    const v = createSceneVariables(defsFromBlock(vars),
      variantsFromBlock(vars, variants));
    expect(v.get("tint")).toBe("#aa8855");
    v.setVariant("night");
    expect(v.values()).toEqual({ tint: "#112233", glow: 0.4, calm: true });
  });
  it("a clock moves the shader setting it is mapped to", () => {
    const v = createSceneVariables(defsFromBlock(vars));
    const seen: unknown[] = [];
    bindSceneToShader(v, { update: (s) => seen.push(s) },
      { glow: "intensity", tint: "colour1" });
    let tick: (n: number) => void = () => undefined;
    bindClock(v, "glow", (s) => 2 * s / 4, (t) => { tick = t;
      return () => undefined; });
    tick(0); tick(1000); tick(2000);
    const glows = seen.map((s: any) => s.intensity);
    expect(glows.at(-1)).toBeCloseTo(1, 5);
    expect(new Set(glows).size).toBeGreaterThan(2);
    expect((seen.at(-1) as any).colour1).toBe("#aa8855");
  });
});

describe("scene-variables block: faults", () => {
  const ok = { variables: vars };
  it("a sound block passes", () => {
    expect(bindFaults({ ...ok, variants, variant: "night",
      drives: "shader-aurora", map: [{ variable: "glow",
        setting: "intensity" }], source: "clock",
      sourceVariable: "glow" })).toEqual([]);
  });
  it("names each mistake", () => {
    const f = (o: object) => bindFaults({ ...ok, ...o }).join(" | ");
    expect(f({ variants: [{ name: "a", set: [{ variable: "tint",
      value: "red" }] }] })).toMatch(/needs a colour/);
    expect(f({ variant: "x" })).toMatch(/starting variant "x"/);
    expect(f({ drives: "shader-sky", map: [{ variable: "calm",
      setting: "speed" }] })).toMatch(/switch/);
    expect(f({ drives: "shader-sky", map: [{ variable: "tint",
      setting: "scale" }] })).toMatch(/cannot drive scale/);
    expect(f({ source: "audio", sourceVariable: "tint" }))
      .toMatch(/number variable/);
    expect(f({ sourceVariable: "glow" })).toMatch(/needs a source/);
  });
});
