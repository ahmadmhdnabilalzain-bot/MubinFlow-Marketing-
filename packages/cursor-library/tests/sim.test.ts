import { describe, expect, it } from "vitest";
import { marketingChain, marketingChainStep, marketingChainStretch }
  from "../src/sim/chain";
import { MarketingFluid } from "../src/sim/fluid";
import { clothRestore, clothTorn, marketingCloth, marketingClothStep }
  from "../src/sim/cloth";
import { trailPush } from "../src/sim/history";
import { marketingRandom } from "../src/math";

describe("the chain (rope and spring chain)", () => {
  it("keeps its length while swung hard", () => {
    const c = marketingChain(24, 10, 100, 0);
    for (let i = 0; i < 240; i++)
      marketingChainStep(c, 100 + Math.sin(i / 8) * 150, 40,
        { gravity: 1000, drag: 0.98, stiffness: 1, floor: 400,
          iterations: 12 }, 1 / 60);
    expect(marketingChainStretch(c)).toBeLessThan(1.12);
  });
  it("settles on the floor and stays above it", () => {
    const c = marketingChain(12, 10, 50, 0);
    for (let i = 0; i < 600; i++)
      marketingChainStep(c, 50, 0, { gravity: 1000, drag: 0.98,
        stiffness: 1, floor: 100 }, 1 / 60);
    expect(Math.max(...c.y)).toBeLessThanOrEqual(100.0001);
  });
  it("stretches when the stiffness is low and the head flings", () => {
    const soft = marketingChain(10, 10, 0, 0), hard = marketingChain(10, 10,
      0, 0);
    const run = (c: typeof soft, k: number) => {
      for (let i = 0; i < 20; i++) marketingChainStep(c, i * 40, 0,
        { gravity: 600, drag: 0.99, stiffness: k, iterations: 3 }, 1 / 60);
      return marketingChainStretch(c);
    };
    expect(run(soft, 0.2)).toBeGreaterThan(run(hard, 1));
  });
});

describe("the fluid grid", () => {
  it("carries dye along a push and loses it with time", () => {
    const f = new MarketingFluid(32);
    f.splat(0.3, 0.5, 40, 0, 0.1, 1, 0.2);
    const before = f.total();
    for (let i = 0; i < 40; i++)
      f.step(1 / 60, { lift: 0, fade: 0.5, damp: 0.35, visc: 0 });
    let right = 0, left = 0;
    for (let j = 1; j <= 32; j++) for (let i = 1; i <= 32; i++)
      (i > 10 ? (right += f.d[f.at(i, j)]!) : (left += f.d[f.at(i, j)]!));
    expect(right).toBeGreaterThan(left * 0.5);
    expect(f.total()).toBeLessThan(before);
    expect(Number.isFinite(f.total())).toBe(true);
  });
  it("smoke rises when lift is on", () => {
    const f = new MarketingFluid(32);
    f.splat(0.5, 0.7, 0, 0, 0.08, 1.5, 0);
    for (let i = 0; i < 60; i++)
      f.step(1 / 60, { lift: 60, fade: 0.9, damp: 0.5, visc: 0 });
    let y = 0, w = 0;
    for (let j = 1; j <= 32; j++) for (let i = 1; i <= 32; i++) {
      const d = f.d[f.at(i, j)]!; y += j * d; w += d;
    }
    expect(y / w).toBeLessThan(0.7 * 32);
  });
});

describe("the cloth", () => {
  const input = (o: object) => ({ x: 100, y: 100, vx: 0, vy: 0,
    down: false, inside: true, radius: 60, push: 1, tear: false, dt: 1 / 60,
    ...o });
  it("is pushed aside by a moving pointer", () => {
    const c = marketingCloth(10, 8, 200, 0, 200);
    const k = c.cols * 4 + 5, x0 = c.x[k]!;
    for (let i = 0; i < 20; i++) marketingClothStep(c,
      input({ x: c.x[k]! - 5, y: c.y[k]!, vx: 900 }));
    expect(c.x[k]!).toBeGreaterThan(x0 + 1);
  });
  it("tears only when tear is on, and restores", () => {
    const run = (tear: boolean) => {
      const c = marketingCloth(10, 8, 200, 0, 200);
      const g = c.cols * 4 + 5;
      for (let i = 0; i < 40; i++) marketingClothStep(c, input({
        x: 100, y: 100 + i * 12, down: true, tear,
        radius: 1, push: 0 }));
      void g; return c;
    };
    expect(clothTorn(run(false))).toBe(0);
    const t = run(true);
    expect(clothTorn(t)).toBeGreaterThan(0);
    clothRestore(t);
    expect(clothTorn(t)).toBe(0);
  });
});

describe("the trail buffer", () => {
  it("folds the tail into a head that stands still", () => {
    const pts = Array.from({ length: 10 }, (_, i) => ({ x: i * 10, y: 0 }));
    const c = { acc: 0, hx: 50, hy: 7 };
    for (let i = 0; i < 40; i++) trailPush(pts, c, 1 / 60);
    for (const p of pts) { expect(p.x).toBe(50); expect(p.y).toBe(7); }
  });
});

describe("the seeded random", () => {
  it("repeats for a seed and differs between seeds", () => {
    const a = marketingRandom(3), b = marketingRandom(3),
      c = marketingRandom(4);
    const x = [a(), a(), a()], y = [b(), b(), b()];
    expect(x).toEqual(y);
    expect(c()).not.toBe(x[0]);
  });
});
