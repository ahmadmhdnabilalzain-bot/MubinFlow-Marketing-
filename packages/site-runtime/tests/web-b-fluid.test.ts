import { describe, expect, it } from "vitest";
import {
  ADVECT, DIVERGENCE, GRID_CAP, PRESSURE, PROJECT, SPLAT, STEPS,
  capGrid, planFluid,
} from "../src/web-b/fluid";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390, dpr: 3 };
const GOOD = { webgl2: true, halfFloat: true };

describe("the fluid plan", () => {
  it("runs live on WebGL2 with a half-float target", () => {
    const p = planFluid(DESK, GOOD);
    expect(p.mode).toBe("live");
    expect(p.sim).toBe(GRID_CAP.full.sim);
  });

  it("falls back to the fluid gradient when the extension is missing", () => {
    const p = planFluid(DESK, { webgl2: true, halfFloat: false });
    expect(p.mode).toBe("fallback");
    expect(p.reason).toMatch(/half-float/);
  });

  it("falls back on WebGL1, no GL, no context and a data saver", () => {
    expect(planFluid(DESK, { webgl2: false, halfFloat: true }).mode)
      .toBe("fallback");
    expect(planFluid({ ...DESK, webgl: false }, GOOD).mode)
      .toBe("fallback");
    expect(planFluid(DESK, null).mode).toBe("fallback");
    expect(planFluid({ ...DESK, saveData: true }, GOOD).mode)
      .toBe("fallback");
  });

  it("gives reduced motion one still frame, not a loop", () => {
    expect(planFluid({ ...DESK, reducedMotion: true }, GOOD).mode)
      .toBe("still");
  });

  it("caps the grid whatever is asked for", () => {
    const big = planFluid(DESK, GOOD, { sim: 4096, dye: 8192 });
    expect(big.sim).toBe(GRID_CAP.full.sim);
    expect(big.dye).toBe(GRID_CAP.full.dye);
    const ph = planFluid(PHONE, GOOD, { sim: 4096, dye: 8192 });
    expect(ph.sim).toBe(GRID_CAP.phone.sim);
    expect(ph.dye).toBe(GRID_CAP.phone.dye);
    expect(ph.iterations).toBeLessThan(big.iterations);
    expect(capGrid("full", { sim: 2, dye: 3 })).toEqual({ sim: 16, dye: 16 });
    expect(capGrid("phone", { sim: 64 }).sim).toBe(64);
  });
});

describe("the solver passes", () => {
  it("one frame runs advect, splat, divergence, pressure, project", () => {
    expect([...STEPS]).toEqual(["advect-velocity", "splat", "divergence",
      "pressure", "project", "advect-dye"]);
  });

  it("each pass reads and writes the fields it should", () => {
    expect(ADVECT).toMatch(/uVelocity[\s\S]*uSource/);
    expect(ADVECT).toMatch(/clamp\(vUv-uDt\*v\*uTexel/);
    expect(SPLAT).toMatch(/exp\(-dot\(p,p\)\/uRadius\)/);
    expect(DIVERGENCE).toMatch(/\.5\*\(r-l\+t-b\)/);
    expect(PRESSURE).toMatch(/\(l\+r\+b\+t-d\)\*\.25/);
    expect(PROJECT).toMatch(/-\.5\*vec2\(r-l,t-b\)/);
  });
});
