// The family as data: registered through the stack's one interface,
// every control checked, every cost inside the budget, a chain of them
// accepted by the stack and a bad value refused with its reason.
import { describe, expect, it } from "vitest";
import { buildPlan, checkStack, getEffect, resolveParams }
  from "@payroll/marketing-layer-stack";
import { controlsOf, costOf, EFFECT_IDS, registerBlurLens, SPECS }
  from "../src/index";

const IDS = ["gaussian-blur", "fast-blur", "bokeh-blur",
  "progressive-blur", "radial-blur", "zoom-blur", "bloom", "halation",
  "chromatic-aberration"];
const photo = { kind: "solid", colour: "#336699" } as const;
const stack = (effects: { id: string; params?: Record<string, number> }[]) =>
  ({ width: 390, height: 844,
    layers: [{ id: "p", source: photo, effects }] });

describe("registration", () => {
  it("adds the nine effects through the stack's own door", () => {
    expect(registerBlurLens()).toEqual(IDS);
    for (const id of IDS) expect(getEffect(id)).toBeDefined();
    expect(EFFECT_IDS).toEqual(IDS);
  });
  it("is harmless to repeat", () => {
    registerBlurLens();
    expect(() => registerBlurLens()).not.toThrow();
  });
  it("leaves the stack's own blur alone", () => {
    registerBlurLens();
    expect(getEffect("blur")!.passes).toBe(2);
    expect(getEffect("gaussian-blur")!.passes).toBe(2);
  });
});

describe("controls", () => {
  it("fills every default inside its own range", () => {
    registerBlurLens();
    for (const id of IDS) {
      const r = resolveParams(getEffect(id)!, {});
      expect(r.ok, id).toBe(true);
      expect(controlsOf(id).length, id).toBeGreaterThan(0);
    }
  });
  it("gives a panel label, kind and range for each control", () => {
    const c = controlsOf("progressive-blur");
    expect(c.map((x) => x.key)).toEqual(["radius", "position", "band",
      "falloff", "angle"]);
    expect(c[0]).toMatchObject({ label: "Radius", kind: "float",
      min: 0, max: 48, default: 24 });
    expect(controlsOf("halation").find((x) => x.key === "tint"))
      .toMatchObject({ kind: "colour", default: "#ff4a1a" });
    expect(controlsOf("zoom-blur").find((x) => x.key === "centre"))
      .toMatchObject({ kind: "vec2", default: [.5, .5] });
    expect(controlsOf("nope")).toEqual([]);
  });
  it("refuses a value outside its range, naming it", () => {
    expect(checkStack(stack([{ id: "gaussian-blur",
      params: { radius: 500 } }]))).toEqual({ ok: false, reason:
      'layer "p": effect gaussian-blur: radius 500 is outside 0 to 48' });
    expect(checkStack(stack([{ id: "bloom", params: { size: 3 } }])))
      .toMatchObject({ ok: false,
        reason: expect.stringMatching(/no param "size"/) });
  });
});

describe("cost budget", () => {
  it("keeps every effect at 100 reads a pixel or fewer", () => {
    for (const s of SPECS) {
      expect(s.cost.taps, s.effect.id).toBeLessThanOrEqual(100);
      expect(s.cost.passes).toBe(s.effect.passes ?? 1);
    }
  });
  it("makes the fast blur the cheaper of the two big blurs", () => {
    expect(costOf("fast-blur")!.taps).toBeLessThan(
      costOf("gaussian-blur")!.taps / 3 + 1);
    expect(costOf("none")).toBeUndefined();
  });
  it("builds each cost from the constants its shader uses", () => {
    for (const s of SPECS)
      expect(s.effect.glsl, s.effect.id).toMatch(/vec4 fx\(vec4 c/);
    expect(getEffect("bokeh-blur")!.glsl).toContain("96");
    expect(getEffect("bloom")!.glsl).toContain("96");
  });
});

describe("in a stack", () => {
  it("accepts eight of them on one layer and counts the passes", () => {
    registerBlurLens();
    const ids = IDS.filter((i) => i !== "fast-blur")
      .map((id) => ({ id }));
    expect(checkStack(stack(ids))).toEqual({ ok: true });
    const want = ids.reduce((n, u) =>
      n + (getEffect(u.id)!.passes ?? 1), 0);
    expect(buildPlan(stack(ids)).steps.filter((s) => s.op === "effect")
      .length).toBe(want);
  });
  it("stops at the stack's limit of eight effects a layer", () => {
    expect(checkStack(stack(IDS.map((id) => ({ id }))))).toMatchObject(
      { ok: false, reason: expect.stringMatching(/9 effects/) });
  });
});
