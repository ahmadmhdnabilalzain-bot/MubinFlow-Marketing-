import { describe, expect, it } from "vitest";
import { ensureBuiltins, getEffect, listEffects, registerEffect,
  resolveParams, type Effect } from "../src/index";

ensureBuiltins();
const fx = (id: string, extra: Partial<Effect> = {}): Effect => ({
  id, label: id, params: [],
  glsl: "vec4 fx(vec4 c, vec2 uv) { return c; }", ...extra });

describe("the one effect interface", () => {
  it("ships six built-ins through the same door", () => {
    expect(listEffects().map((e) => e.id)).toEqual(expect.arrayContaining(
      ["grayscale", "invert", "tint", "brightness-contrast", "pixelate",
        "blur"]));
    expect(getEffect("blur")!.passes).toBe(2);
  });
  it("takes a new effect from any module", () => {
    registerEffect(fx("unit-test-fade", { params: [
      { key: "amount", kind: "float", default: 0.5, min: 0, max: 1 }] }));
    expect(getEffect("unit-test-fade")).toBeDefined();
  });
  it("refuses a badly formed effect", () => {
    expect(() => registerEffect(fx("Bad Id"))).toThrow(/kebab/);
    expect(() => registerEffect(fx("grayscale"))).toThrow(/exists/);
    expect(() => registerEffect(fx("no-fn", { glsl: "void main(){}" })))
      .toThrow(/vec4 fx/);
    expect(() => registerEffect(fx("too-many", { passes: 9 })))
      .toThrow(/passes/);
    expect(() => registerEffect(fx("bad-key", { params: [
      { key: "Bad Key", kind: "float", default: 0, min: 0, max: 1 }] })))
      .toThrow(/param/);
  });
});

describe("params", () => {
  const tint = getEffect("tint")!;
  it("fills defaults and turns a colour into three channels", () => {
    const r = resolveParams(tint, { colour: "#ff0000" });
    expect(r).toEqual({ ok: true, values: { colour: [1, 0, 0],
      amount: 1 } });
  });
  it("names the first fault", () => {
    const g = getEffect("grayscale")!;
    expect(resolveParams(g, { amount: 3 })).toEqual({ ok: false,
      reason: "effect grayscale: amount 3 is outside 0 to 1" });
    expect(resolveParams(g, { size: 1 })).toMatchObject({ ok: false });
    expect(resolveParams(tint, { colour: "red" })).toMatchObject(
      { ok: false, reason: expect.stringMatching(/hex colour/) });
    expect(resolveParams(g, { amount: "x" })).toMatchObject(
      { ok: false, reason: expect.stringMatching(/number/) });
  });
});
