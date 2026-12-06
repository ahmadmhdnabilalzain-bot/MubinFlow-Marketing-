import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { coffeeShot, compileShot, validateShot } from "../src";
import { simulateRapier } from "../src/sim-rapier";

const size = { width: 270, height: 480, seconds: 4 };
const compiled = (n = 50) => compileShot(validateShot(coffeeShot(size, n)));
const hash = (t: object) =>
  createHash("sha256").update(JSON.stringify(t)).digest("hex");

describe("rigid-body simulation (Rapier, no engine needed)", () => {
  it("gives the same motion twice, bit for bit", async () => {
    const a = await simulateRapier(compiled());
    const b = await simulateRapier(compiled());
    expect(hash(a)).toBe(hash(b));
  });

  it("changes with the seed", async () => {
    const s = coffeeShot(size, 50) as any;
    s.seed = 8;
    const a = await simulateRapier(compiled());
    const b = await simulateRapier(compileShot(validateShot(s)));
    expect(hash(a)).not.toBe(hash(b));
  });

  it("keeps beans above the surface, inside the walls, at rest",
    async () => {
    const c = compiled();
    const t = await simulateRapier(c);
    const names = Object.keys(t);
    expect(names).toHaveLength(50);
    const b = c.shot.surface!.bounds!;
    const rows = names.map((n) => t[n]!);
    // The thinnest half-width of a bean is about 0.28 cm.
    for (const r of rows) {
      for (const p of r) expect(p[1]!).toBeGreaterThan(0.15);
    }
    const frames = rows[0]!.length;
    for (const r of rows) {
      const last = r[frames - 1]!, prev = r[frames - 2]!;
      expect(Math.abs(last[0]!)).toBeLessThan(b.halfX + 0.5);
      expect(Math.abs(last[2]! - b.centerZ)).toBeLessThan(b.halfZ + 0.5);
      const speed = Math.hypot(last[0]! - prev[0]!, last[1]! - prev[1]!,
        last[2]! - prev[2]!) * 30;
      expect(speed).toBeLessThan(0.5);
    }
  });

  it("makes beans fall with weight: speed grows as they fall",
    async () => {
    const t = await simulateRapier(compiled(30));
    const r = Object.values(t).sort((a, b) => b[0]![1]! - a[0]![1]!)[0]!;
    // Free fall at 250 cm/s^2 for the first 0.3 s: v = g t.
    const dy = (i: number) => (r[i]![1]! - r[i + 1]![1]!) * 30;
    expect(dy(6)).toBeGreaterThan(dy(2));
    expect(dy(8)).toBeGreaterThan(dy(4));
  });

  it("beans collide: none overlap more than a skin at the end", async () => {
    const t = await simulateRapier(compiled());
    const last = Object.values(t).map((r) => r[r.length - 1]!);
    let worst = 9;
    for (let a = 0; a < last.length; a++) for (let b = a + 1; b < last.length;
      b++) {
      worst = Math.min(worst, Math.hypot(last[a]![0]! - last[b]![0]!,
        last[a]![1]! - last[b]![1]!, last[a]![2]! - last[b]![2]!));
    }
    // Two thinnest half-widths (0.28 each) apart at the very least.
    expect(worst).toBeGreaterThan(0.45);
  });
});
