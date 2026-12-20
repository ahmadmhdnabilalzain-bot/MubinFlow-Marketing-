import { describe, expect, it } from "vitest";
import { ensureBuiltins, getEffect, resolveParams }
  from "@payroll/marketing-layer-stack";
import { DISTORT, registerDistort } from "../src/index";

ensureBuiltins();
const IDS = ["distort-liquify", "distort-swirl", "distort-polar",
  "distort-stretch", "distort-flow", "distort-shatter"];

describe("the six distortions in the layer stack", () => {
  it("register through the one effect interface, once", () => {
    expect(registerDistort()).toEqual(IDS);
    expect(registerDistort()).toEqual(IDS);
    for (const id of IDS) expect(getEffect(id)).toBeDefined();
    expect(DISTORT.map((e) => e.id)).toEqual(IDS);
  });
  it("take their defaults, and each default is inside its range", () => {
    registerDistort();
    for (const id of IDS)
      expect(resolveParams(getEffect(id)!, {})).toMatchObject({ ok: true });
  });
  it("refuse out-of-range values with the effect named", () => {
    registerDistort();
    expect(resolveParams(getEffect("distort-swirl")!, { radius: 9 }))
      .toEqual({ ok: false,
        reason: "effect distort-swirl: radius 9 is outside 0.05 to 1.5" });
    expect(resolveParams(getEffect("distort-stretch")!, { amount: -1 }))
      .toMatchObject({ ok: false });
    expect(resolveParams(getEffect("distort-shatter")!, { cells: 1 }))
      .toMatchObject({ ok: false });
    expect(resolveParams(getEffect("distort-polar")!, { centre: [1] }))
      .toMatchObject({ ok: false });
  });
});
