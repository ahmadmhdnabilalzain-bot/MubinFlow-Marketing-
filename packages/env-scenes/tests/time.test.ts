import { describe, expect, it } from "vitest";
import { hourOf, isNight, lightingAt, TIME_HOURS } from "../src/time";
import { TIME_IDS } from "../src/types";

describe("time of day", () => {
  it("names resolve to their hour and numbers wrap into 0..24", () => {
    for (const t of TIME_IDS) expect(hourOf(t)).toBe(TIME_HOURS[t]);
    expect(hourOf(25.5)).toBeCloseTo(1.5);
    expect(hourOf(-1)).toBe(23);
    expect(hourOf(undefined)).toBe(12);
    expect(() => hourOf(NaN)).toThrow(/bad hour/);
  });
  it("the sun is high at noon and below the horizon at night", () => {
    expect(lightingAt("noon").sunElevation).toBeGreaterThan(0.7);
    expect(lightingAt("night").sunElevation).toBeLessThan(0);
    expect(isNight(lightingAt("night"))).toBe(true);
    expect(isNight(lightingAt("noon"))).toBe(false);
  });
  it("noon is brighter than dusk, dusk than night", () => {
    const i = (t: "noon" | "dusk" | "night") =>
      lightingAt(t).sunIntensity;
    expect(i("noon")).toBeGreaterThan(i("dusk"));
    expect(i("dusk")).toBeGreaterThan(i("night"));
  });
  it("only the night sky shows stars", () => {
    expect(lightingAt("night").stars).toBeGreaterThan(0.8);
    expect(lightingAt(0).stars).toBe(1);
    expect(lightingAt("noon").stars).toBe(0);
  });
  it("the colours are blended, not stepped, between hours", () => {
    const a = lightingAt(8).zenith, b = lightingAt(10).zenith;
    expect(a).not.toBe(b);
    expect(a).toMatch(/^#[0-9a-f]{6}$/);
  });
  it("is continuous across midnight", () => {
    const a = lightingAt(23.99), b = lightingAt(0);
    expect(Math.abs(a.sunElevation - b.sunElevation)).toBeLessThan(0.02);
    expect(a.zenith).toBe(b.zenith);
  });
});
