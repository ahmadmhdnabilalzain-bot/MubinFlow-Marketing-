import { describe, expect, it } from "vitest";
import { flowTaps, flowVelocity, hash2, liquifyMap, polarMap, shatterMap,
  stretchMap, swirlMap, FLOW_TAPS } from "../src/index";

const A = 16 / 9, C = [0.5, 0.5] as const;
const dist = (p: readonly number[], q: readonly number[]) =>
  Math.hypot((p[0]! - q[0]!) * A, p[1]! - q[1]!);

describe("swirl", () => {
  const p = { centre: C, radius: 0.4, strength: 5 };
  it("turns a point about the centre and keeps its distance", () => {
    const s = swirlMap(0.6, 0.55, A, p);
    expect(s).not.toEqual([0.6, 0.55]);
    expect(dist(s, C)).toBeCloseTo(dist([0.6, 0.55], C), 9);
  });
  it("leaves the centre and everything beyond the radius alone", () => {
    expect(swirlMap(0.5, 0.5, A, p)).toEqual([0.5, 0.5]);
    expect(swirlMap(0.95, 0.9, A, p)).toEqual([0.95, 0.9]);
  });
  it("turns the other way with the other sign", () => {
    const a = swirlMap(0.6, 0.55, A, p);
    const b = swirlMap(0.6, 0.55, A, { ...p, strength: -5 });
    const d = [(0.6 - 0.5) * A, 0.05];
    const cross = (s: readonly number[]) =>
      (s[0]! - 0.5) * A * d[1]! - (s[1]! - 0.5) * d[0]!;
    expect(Math.sign(cross(a))).toBe(-Math.sign(cross(b)));
    expect(Math.abs(cross(a))).toBeGreaterThan(1e-3);
  });
});

describe("polar", () => {
  const p = { centre: C, amount: 1, unwrap: 0 };
  it("is the identity at amount 0", () => {
    expect(polarMap(0.3, 0.7, A, { ...p, amount: 0 })).toEqual([0.3, 0.7]);
  });
  it("sends the point above the centre to the middle column", () => {
    const s = polarMap(0.5, 0.75, A, p);
    expect(s[0]).toBeCloseTo(0.5, 9);
    expect(s[1]).toBeCloseTo(0.5, 9);
  });
  it("unwrap undoes polar inside the rim", () => {
    for (const [u, v] of [[0.42, 0.61], [0.58, 0.4], [0.5, 0.7]] as const) {
      const fwd = polarMap(u, v, A, p);
      const back = polarMap(fwd[0], fwd[1], A, { ...p, unwrap: 1 });
      expect(back[0]).toBeCloseTo(u, 6);
      expect(back[1]).toBeCloseTo(v, 6);
    }
  });
});

describe("stretch", () => {
  const p = { centre: C, angle: 0, amount: 2, width: 0.2 };
  it("is the identity at amount 0 and far from the band", () => {
    expect(stretchMap(0.8, 0.6, A, { ...p, amount: 0 })[0])
      .toBeCloseTo(0.8, 9);
    const far = stretchMap(0.8, 0.98, A, p);
    expect(Math.abs(far[0] - 0.8)).toBeLessThan(0.01);
  });
  it("magnifies along the axis inside the band", () => {
    const s = stretchMap(0.8, 0.5, A, p);
    expect(Math.abs(s[0] - 0.5)).toBeCloseTo(0.3 / 3, 9);
    expect(s[1]).toBeCloseTo(0.5, 9);
  });
  it("follows the angle", () => {
    const s = stretchMap(0.5, 0.8, A, { ...p, angle: 90 });
    expect(s[0]).toBeCloseTo(0.5, 9);
    expect(Math.abs(s[1] - 0.5)).toBeCloseTo(0.3 / 3, 9);
  });
});

describe("liquify", () => {
  const p = { amount: 0.03, scale: 3, speed: 0.6 };
  it("is the identity at amount 0 and bounded otherwise", () => {
    expect(liquifyMap(0.3, 0.4, A, 1, { ...p, amount: 0 })).toEqual(
      [0.3, 0.4]);
    for (let i = 0; i < 200; i++) {
      const u = (i * 0.37) % 1, v = (i * 0.61) % 1;
      const s = liquifyMap(u, v, A, i * 0.1, p);
      expect(Math.abs(s[1] - v)).toBeLessThanOrEqual(1.5 * p.amount + 1e-9);
      expect(Math.abs(s[0] - u) * A).toBeLessThanOrEqual(
        1.5 * p.amount + 1e-9);
    }
  });
  it("moves with time, and stands still at speed 0", () => {
    const a = liquifyMap(0.3, 0.4, A, 0, p), b = liquifyMap(0.3, 0.4, A, 2, p);
    expect(a).not.toEqual(b);
    expect(liquifyMap(0.3, 0.4, A, 0, { ...p, speed: 0 })).toEqual(
      liquifyMap(0.3, 0.4, A, 9, { ...p, speed: 0 }));
  });
});

describe("flow", () => {
  const p = { amount: 0.05, scale: 2, speed: 0.5, smear: 0.6 };
  it("is divergence free (a curl: it never bunches pixels up)", () => {
    const e = 1e-4;
    for (const [u, v] of [[0.3, 0.4], [0.7, 0.2], [0.5, 0.9]] as const) {
      const f = (x: number, y: number) => flowVelocity(x, y, A, 1.3, p);
      const dx = (f(u + e, v)[0] - f(u - e, v)[0]) / (2 * e) * A;
      const dy = (f(u, v + e)[1] - f(u, v - e)[1]) / (2 * e);
      expect(Math.abs(dx + dy)).toBeLessThan(1e-4 * 1000);
    }
  });
  it("never moves a point further than the amount", () => {
    for (let i = 0; i < 100; i++) {
      const f = flowVelocity((i * 0.13) % 1, (i * 0.29) % 1, A, i, p);
      expect(Math.hypot(f[0] * A, f[1])).toBeLessThanOrEqual(p.amount
        * 1.0001);
    }
  });
  it("takes taps along the flow, one when smear is 0", () => {
    const t = flowTaps(0.4, 0.4, A, 0, p);
    expect(t).toHaveLength(FLOW_TAPS);
    const one = flowTaps(0.4, 0.4, A, 0, { ...p, smear: 0 });
    expect(new Set(one.map((q) => q.join()))).toHaveProperty("size", 1);
    expect(t[0]).not.toEqual(t[FLOW_TAPS - 1]);
  });
});

describe("shatter", () => {
  const p = { centre: C, cells: 8, amount: 0, spin: 0.5, shade: 0.4 };
  it("hashes the same cell to the same two values in 0 to 1", () => {
    expect(hash2(3, -2)).toEqual(hash2(3, -2));
    for (let i = -20; i < 20; i++) {
      const h = hash2(i, i * 3 + 1);
      expect(h[0]).toBeGreaterThanOrEqual(0); expect(h[0]).toBeLessThan(1);
      expect(h[1]).toBeGreaterThanOrEqual(0); expect(h[1]).toBeLessThan(1);
    }
  });
  it("is the identity at amount 0", () => {
    for (const [u, v] of [[0.2, 0.3], [0.55, 0.8], [0.9, 0.1]] as const) {
      const h = shatterMap(u, v, A, p)!;
      expect(h.uv[0]).toBeCloseTo(u, 9); expect(h.uv[1]).toBeCloseTo(v, 9);
      expect(h.dim).toBe(1);
    }
  });
  it("breaks: cracks open, shards move and dim, the same each time", () => {
    const q = { ...p, amount: 0.9 };
    let cracks = 0, moved = 0, dim = 0, n = 0;
    for (let y = 1; y < 60; y++) for (let x = 1; x < 100; x++) {
      const u = x / 100, v = y / 60, h = shatterMap(u, v, A, q);
      n++;
      if (!h) { cracks++; continue; }
      if (Math.abs(h.uv[0] - u) > 0.01 || Math.abs(h.uv[1] - v) > 0.01)
        moved++;
      if (h.dim < 0.99) dim++;
      expect(shatterMap(u, v, A, q)).toEqual(h);
    }
    expect(cracks / n).toBeGreaterThan(0.03);
    expect(cracks / n).toBeLessThan(0.5);
    expect(moved / n).toBeGreaterThan(0.5);
    expect(dim / n).toBeGreaterThan(0.5);
  });
  it("opens more cracks the more it is pushed", () => {
    const count = (amount: number) => {
      let c = 0;
      for (let y = 1; y < 40; y++) for (let x = 1; x < 70; x++)
        if (!shatterMap(x / 70, y / 40, A, { ...p, amount })) c++;
      return c;
    };
    expect(count(0.2)).toBeLessThan(count(0.9));
  });
});
