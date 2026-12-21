import { describe, expect, it } from "vitest";
import { CELL, MAGNET_RADIUS, MAX_SPIKE, easeStrength, ferroFragment,
  nearestRoot, spikeTarget } from "./ferro";

describe("ferrofluid spikes", () => {
  it("stay between 0 and the cap for any pointer", () => {
    for (let i = 0; i < 500; i++) {
      const x = Math.sin(i) * 4, y = Math.cos(i * 1.3) * 4;
      for (const p of [{ x: 0, y: 0, active: true },
        { x: 1e9, y: -1e9, active: true }, { x: NaN, y: 0, active: true },
        { x: 0, y: 0, active: false }]) {
        const h = spikeTarget(x, y, p);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThanOrEqual(MAX_SPIKE);
      }
    }
  });
  it("rise toward the magnet and rest low far from it", () => {
    const m = { x: 0, y: 0, active: true };
    expect(spikeTarget(0, 0, m)).toBeCloseTo(MAX_SPIKE);
    expect(spikeTarget(MAGNET_RADIUS * 2, 0, m)).toBeCloseTo(0.12);
    expect(spikeTarget(0.2, 0, m)).toBeLessThan(spikeTarget(0.05, 0, m));
  });
  it("ease strength inside 0..1, even from a bad start or a long frame", () => {
    let s = 0;
    for (let i = 0; i < 100; i++) {
      s = easeStrength(s, i % 2 ? 5 : -5, i % 5 === 0 ? 9 : 0.016);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
    expect(easeStrength(0, 1, 0.016)).toBeGreaterThan(0);
  });
  it("find the nearest lattice root", () => {
    for (let i = 0; i < 300; i++) {
      const x = Math.sin(i * 0.9) * 2, y = Math.cos(i * 1.1) * 2;
      const [rx, ry] = nearestRoot(x, y);
      const got = Math.hypot(x - rx, y - ry);
      expect(got).toBeLessThanOrEqual(CELL * 0.6);
    }
  });
  it("uses the same cell and radius in the shader", () => {
    expect(ferroFragment).toContain(`const float C=${CELL}`);
    expect(ferroFragment).toContain(String(MAGNET_RADIUS));
  });
});
