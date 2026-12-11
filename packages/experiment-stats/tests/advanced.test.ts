import { describe, expect, it } from "vitest";
import {
  covariance, cuped, daysNeeded, minDetectableLift, normalDraw, seeded,
  sampleSizeMean, sampleSizeProportion, sequentialLooks, valueArm, welch,
  withCuped,
} from "../src";

describe("sample size", () => {
  it("20% to 25%, 80% power: about 1,090 (Evan Miller: 1,091)", () => {
    const n = sampleSizeProportion(0.2, 0.25);
    expect(n).toBeGreaterThan(1080);
    expect(n).toBeLessThan(1100);
  });
  it("means: close to Lehr's 16 sd^2 / delta^2", () => {
    const n = sampleSizeMean(1, 0.1);
    expect(n).toBeGreaterThan(1500);
    expect(n).toBeLessThan(1650);
  });
  it("round-trips through the minimum detectable lift", () => {
    const n = sampleSizeProportion(0.1, 0.2);
    expect(minDetectableLift(0.1, n)).toBeCloseTo(0.2, 3);
  });
  it("counts days and applies CUPED", () => {
    expect(daysNeeded(1000, 300)).toBe(7);
    expect(withCuped(1000, 0.6)).toBe(640);
  });
});

describe("CUPED", () => {
  it("removes all variance when y is exactly 2x", () => {
    const x = [1, 2, 3, 4];
    const r = cuped({ x, y: x.map((v) => 2 * v) },
      { x, y: x.map((v) => 2 * v) });
    expect(r.theta).toBeCloseTo(2, 12);
    expect(r.varianceReduction).toBeCloseTo(1, 10);
  });
  it("cuts variance by about rho^2 and keeps the planted effect", () => {
    const rng = seeded(11);
    const make = (lift: number) => {
      const x: number[] = [];
      const y: number[] = [];
      for (let i = 0; i < 20000; i++) {
        const pre = 10 + 3 * normalDraw(rng);
        x.push(pre);
        y.push(pre + lift + 3 * normalDraw(rng)); // rho^2 = 0.5
      }
      return { x, y };
    };
    const c = make(0);
    const t = make(0.5);
    const r = cuped(c, t);
    expect(r.varianceReduction).toBeGreaterThan(0.45);
    expect(r.varianceReduction).toBeLessThan(0.55);
    const adj = welch(r.control, r.treatment);
    const raw = welch(valueArm(c.y), valueArm(t.y));
    expect(adj.difference).toBeGreaterThan(0.4);
    expect(adj.difference).toBeLessThan(0.6);
    expect(adj.standardError).toBeLessThan(raw.standardError * 0.8);
    expect(covariance(c.x, c.x)).toBeGreaterThan(8);
  });
});

function peekRate(effect: number, useSequential: boolean): number {
  const rng = seeded(99);
  const sims = 1500;
  const looks = 20;
  const batch = 100;
  const tau = Math.sqrt(2 / (batch * looks));
  let hits = 0;
  for (let s = 0; s < sims; s++) {
    let sum = 0;
    const seen = [];
    for (let k = 1; k <= looks; k++) {
      sum += effect + Math.sqrt(2 / batch) * normalDraw(rng);
      const se = Math.sqrt(2 / (batch * k));
      const est = sum / k;
      seen.push({ estimate: est, standardError: se });
      const naive = Math.abs(est / se) > 1.96;
      const seq = sequentialLooks(seen, tau).decision !== "continue";
      if (useSequential ? seq : naive) { hits++; break; }
    }
  }
  return hits / sims;
}

describe("sequential testing", () => {
  it("naive peeking inflates false wins; mSPRT holds alpha", () => {
    expect(peekRate(0, false)).toBeGreaterThan(0.15);
    expect(peekRate(0, true)).toBeLessThan(0.06);
  });
  it("still finds a real effect before the last look", () => {
    expect(peekRate(0.3, true)).toBeGreaterThan(0.8);
  });
  it("its p-value never rises and it never stops on a small look", () => {
    const first = sequentialLooks([{ estimate: 3, standardError: 1 }], 0.5);
    const later = sequentialLooks([{ estimate: 3, standardError: 1 },
      { estimate: 0.1, standardError: 0.5 }], 0.5);
    expect(later.pValue).toBeLessThanOrEqual(first.pValue);
    expect(sequentialLooks([{ estimate: 0.1, standardError: 1 }], 0.5)
      .decision).toBe("continue");
  });
});
