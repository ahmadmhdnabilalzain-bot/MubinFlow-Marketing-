import { describe, expect, it, vi } from "vitest";
import { audioLevel, bindAudio, bindClock, bindSceneToShader,
  createSceneVariables } from "../src/index";

const defs = () => [
  { name: "glow", kind: "number" as const, min: 0, max: 2, default: 1 },
  { name: "tint", kind: "colour" as const, default: "#1F6F5C" },
  { name: "calm", kind: "boolean" as const, default: false }];
const variants = {
  dawn: { glow: 0.5, tint: "#E8A35C" },
  night: { glow: 1.8, calm: true } };

describe("variables: set, get, manifest", () => {
  it("starts at the defaults and lists them in the manifest", () => {
    const v = createSceneVariables(defs(), variants);
    expect(v.get("glow")).toBe(1);
    expect(v.get("tint")).toBe("#1f6f5c");
    const m = v.manifest();
    expect(m.variables.map((x) => x.name))
      .toEqual(["glow", "tint", "calm"]);
    expect(m.variables[0]).toMatchObject({ kind: "number", value: 1 });
    expect(m.variants).toEqual(["dawn", "night"]);
    expect(m.variant).toBeNull();
  });
  it("clamps numbers, lowercases colours, refuses bad values", () => {
    const v = createSceneVariables(defs());
    expect(v.set("glow", 9)).toBe(2);
    expect(v.set("glow", -3)).toBe(0);
    expect(v.set("tint", "#ABCDEF")).toBe("#abcdef");
    expect(() => v.set("glow", "x")).toThrow(/bad value/);
    expect(() => v.set("glow", NaN)).toThrow(/bad value/);
    expect(() => v.set("tint", "red")).toThrow(/bad value/);
    expect(() => v.set("calm", 1)).toThrow(/bad value/);
    expect(() => v.set("nope", 1)).toThrow(/no such variable/);
    expect(() => v.get("nope")).toThrow(/no such variable/);
  });
  it("refuses bad definitions and variants", () => {
    const d = defs();
    expect(() => createSceneVariables([...d, d[0]!])).toThrow(/duplicate/);
    expect(() => createSceneVariables([{ name: "Bad name",
      kind: "boolean", default: true }])).toThrow(/bad name/);
    expect(() => createSceneVariables([{ name: "x", kind: "number",
      min: 2, max: 1, default: 1 }])).toThrow(/bad range/);
    expect(() => createSceneVariables(d, { a: { ghost: 1 } }))
      .toThrow(/no such variable/);
    expect(() => createSceneVariables(d, { a: { glow: "x" } }))
      .toThrow(/bad value/);
  });
});

describe("variables: on change and variants", () => {
  it("tells a listener only when a value really changes", () => {
    const v = createSceneVariables(defs());
    const fn = vi.fn();
    const off = v.onChange("glow", fn);
    v.set("glow", 1); expect(fn).not.toHaveBeenCalled();
    v.set("glow", 1.5);
    expect(fn).toHaveBeenCalledWith(
      { name: "glow", value: 1.5, previous: 1 });
    off(); v.set("glow", 0.2); expect(fn).toHaveBeenCalledTimes(1);
    expect(() => v.onChange("nope", fn)).toThrow(/no such variable/);
  });
  it("tells a star listener about every variable", () => {
    const v = createSceneVariables(defs(), variants);
    const seen: string[] = [];
    v.onChange("*", (c) => seen.push(c.name));
    v.setVariant("dawn");
    expect(seen).toEqual(["glow", "tint"]);
  });
  it("applies a variant, keeps what it does not name", () => {
    const v = createSceneVariables(defs(), variants);
    v.setVariant("dawn");
    expect(v.values()).toEqual({ glow: 0.5, tint: "#e8a35c",
      calm: false });
    expect(v.variant).toBe("dawn");
    v.setVariant("night");
    expect(v.values()).toEqual({ glow: 1.8, tint: "#e8a35c",
      calm: true });
    expect(() => v.setVariant("noon")).toThrow(/no such variant/);
    expect(v.variant).toBe("night");
  });
});

describe("variables: bound to a shader, a clock and a level", () => {
  it("pushes mapped values into a shader now and on change", () => {
    const v = createSceneVariables(defs(), variants);
    const calls: object[] = [];
    const off = bindSceneToShader(v, { update: (s) => calls.push(
      s as object) }, { glow: "intensity", tint: "colour2" });
    expect(calls[0]).toEqual({ intensity: 1, colour2: "#1f6f5c" });
    v.setVariant("dawn");
    expect(calls.at(-1)).toEqual({ intensity: 0.5,
      colour2: "#e8a35c" });
    const n = calls.length; off(); v.set("glow", 1.2);
    expect(calls).toHaveLength(n);
  });
  it("drives a number from a clock", () => {
    const v = createSceneVariables(defs());
    let tick: (n: number) => void = () => undefined;
    let stopped = false;
    const off = bindClock(v, "glow", (s) => s, (f) => { tick = f;
      return () => { stopped = true; }; });
    tick(5000); tick(5500);
    expect(v.get("glow")).toBe(0.5);
    off(); expect(stopped).toBe(true);
  });
  it("drives a number from a level, inside its own range", () => {
    expect(audioLevel([])).toBe(0);
    expect(audioLevel([255, 255])).toBe(1);
    const v = createSceneVariables(defs());
    let tick: (n: number) => void = () => undefined;
    bindAudio(v, "glow", { frequencyBinCount: 4,
      getByteFrequencyData: (b) => b.fill(255) },
      (f) => { tick = f; return () => undefined; });
    tick(0); expect(v.get("glow")).toBe(2);
    expect(() => bindAudio(v, "calm", { frequencyBinCount: 1,
      getByteFrequencyData: () => undefined },
      () => () => undefined)).toThrow(/not a number/);
  });
});
