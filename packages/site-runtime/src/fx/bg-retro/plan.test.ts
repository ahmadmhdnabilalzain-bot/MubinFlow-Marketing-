import { describe, expect, it } from "vitest";
import type { Env } from "../../capabilities";
import {
  SCALE, planBgRetro, retroGradientCss, settingsOf, stepDownPlan,
} from "./index";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 375, dpr: 3 };

describe("the plan", () => {
  it("is nothing without WebGL or with a data saver", () => {
    expect(planBgRetro({ ...DESK, webgl: false }, { kind: "crt" }))
      .toBeNull();
    expect(planBgRetro({ ...DESK, saveData: true }, { kind: "radar" }))
      .toBeNull();
    expect(planBgRetro(DESK, { kind: "x" as never })).toBeNull();
  });
  it("loops on a desktop and stands still for reduced motion", () => {
    expect(planBgRetro(DESK, { kind: "glyphs" })!.still).toBe(false);
    expect(planBgRetro({ ...DESK, reducedMotion: true },
      { kind: "glyphs" })!.still).toBe(true);
  });
  it("draws fewer pixels on a phone than on a desktop", () => {
    const d = planBgRetro(DESK, { kind: "dither" })!;
    const p = planBgRetro(PHONE, { kind: "dither" })!;
    expect(d.tier).toBe("full");
    expect(p.tier).toBe("phone");
    expect(p.scale).toBeLessThan(d.scale);
    expect(d.scale).toBe(SCALE.full);
  });
  it("turns the cell size from CSS pixels into render pixels", () => {
    const p = planBgRetro(DESK, { kind: "glyphs", cell: 20 })!;
    expect(p.settings.cell).toBe(Math.round(20 * SCALE.full));
    const tiny = planBgRetro(PHONE, { kind: "crt", cell: 2 })!;
    expect(tiny.settings.cell).toBeGreaterThanOrEqual(2);
  });
});

describe("stepping down when frames run long", () => {
  it("lowers the resolution until the floor, then gives up", () => {
    const base = settingsOf({ kind: "radar" });
    let p = planBgRetro(DESK, { kind: "radar" })!, n = 0;
    for (let next = stepDownPlan(p, base); next; next = stepDownPlan(p, base)) {
      expect(next.scale).toBeLessThan(p.scale);
      p = next; n++;
    }
    expect(n).toBeGreaterThanOrEqual(2);
    expect(p.scale).toBeGreaterThanOrEqual(SCALE.floor);
    expect(p.scale * 0.7).toBeLessThan(SCALE.floor);
  });
});

describe("the gradient kept for no WebGL", () => {
  it("is plain CSS built from the palette", () => {
    const css = retroGradientCss({ kind: "crt" });
    expect(css).toMatch(/^linear-gradient\(160deg, #06130d, #0d3a26 55%/);
  });
});
