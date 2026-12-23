import { describe, expect, it } from "vitest";
import {
  POINT_CAP, STEP, STRAND_CAP, capStrands, createStrands, gust,
  planStrands, surfaceRoots, type Pointer, type StrandOptions, type Wind,
} from "../src/web-b/strands";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390, dpr: 3 };

const OPTS: StrandOptions = { count: 60, points: 8, length: 0.7,
  surface: { kind: "dome", radius: 1.5 }, seed: 7, iterations: 5,
  stiffness: 55, damping: 0.97, gravity: 2 };
const WIND: Wind = { x: 1, z: 0.4, strength: 5 };
const calm: Wind = { x: 0, z: 0, strength: 0 };
const NO_PTR = (): Pointer => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
  radius: 0.8, strength: 420, push: 30, active: false });

const tip = (s: ReturnType<typeof createStrands>, i: number) => {
  const at = (i * s.points + s.points - 1) * 3;
  return [s.pos[at]!, s.pos[at + 1]!, s.pos[at + 2]!] as const;
};

describe("verlet chains keep their length", () => {
  it("holds every link within 1 per cent under wind and a pointer", () => {
    const s = createStrands(OPTS), p = NO_PTR();
    p.active = true; p.y = 1.6; p.radius = 1.2;
    for (let i = 0; i < 400; i++) {
      p.x = Math.sin(i / 20) * 1.1; p.z = Math.cos(i / 20) * 1.1;
      p.vx = Math.cos(i / 20) * 6; p.vz = -Math.sin(i / 20) * 6;
      s.step(WIND, p);
    }
    expect(s.maxLengthError()).toBeLessThan(0.01);
  });

  it("is a real measure: with no relaxation the links stretch", () => {
    const s = createStrands({ ...OPTS, iterations: 0 }), p = NO_PTR();
    p.active = true; p.y = 1.6; p.radius = 1.2;
    for (let i = 0; i < 120; i++) s.step(WIND, p);
    expect(s.maxLengthError()).toBeGreaterThan(0.05);
  });

  it("never moves a root", () => {
    const s = createStrands(OPTS);
    const roots = Array.from(s.roots.pos);
    for (let i = 0; i < 200; i++) s.step(WIND, NO_PTR());
    for (let i = 0; i < s.count; i++) {
      for (let k = 0; k < 3; k++) {
        expect(s.pos[i * s.points * 3 + k]).toBeCloseTo(roots[i * 3 + k]!, 5);
      }
    }
  });

  it("keeps every point out of the surface", () => {
    const s = createStrands(OPTS);
    for (let i = 0; i < 200; i++) s.step(WIND, NO_PTR());
    for (let n = 0; n < s.count * s.points; n++) {
      const d = Math.hypot(s.pos[n * 3]!, s.pos[n * 3 + 1]!, s.pos[n * 3 + 2]!);
      expect(d).toBeGreaterThan(1.5 - 0.06);
    }
  });
});

describe("forces", () => {
  it("wind leans the tips the way it blows", () => {
    const s = createStrands({ ...OPTS, surface: { kind: "plane", width: 3,
      depth: 3 } });
    const x0 = Array.from({ length: s.count }, (_, i) => tip(s, i)[0]);
    for (let i = 0; i < 180; i++) s.step({ x: 1, z: 0, strength: 8 },
      NO_PTR());
    let moved = 0;
    for (let i = 0; i < s.count; i++) moved += tip(s, i)[0] - x0[i]!;
    expect(moved / s.count).toBeGreaterThan(0.05);
  });

  it("the pointer pushes tips away from it, and only inside its radius", () => {
    const calmField = (active: boolean) => {
      const s = createStrands({ ...OPTS, surface: { kind: "plane",
        width: 3, depth: 3 } });
      const p = NO_PTR();
      p.active = active; p.x = 0; p.y = 0.3; p.z = 0; p.radius = 0.7;
      for (let i = 0; i < 90; i++) s.step(calm, p);
      return s;
    };
    const pushed = calmField(true), still = calmField(false);
    let nearMoved = 0, farMoved = 0, near = 0, far = 0;
    for (let i = 0; i < pushed.count; i++) {
      const a = tip(pushed, i), b = tip(still, i);
      const r = Math.hypot(pushed.roots.pos[i * 3]!,
        pushed.roots.pos[i * 3 + 2]!);
      const away = (a[0] - b[0]) * pushed.roots.pos[i * 3]! +
        (a[2] - b[2]) * pushed.roots.pos[i * 3 + 2]!;
      if (r < 0.5) { nearMoved += away; near++; }
      else if (r > 1.1) { farMoved += Math.abs(away); far++; }
    }
    expect(near).toBeGreaterThan(0);
    expect(nearMoved / near).toBeGreaterThan(0.01);
    expect(farMoved / Math.max(1, far)).toBeLessThan(0.0005);
  });

  it("strands spring back once the pointer has gone", () => {
    const s = createStrands({ ...OPTS, surface: { kind: "plane", width: 3,
      depth: 3 } });
    const p = NO_PTR(); p.active = true; p.y = 0.3; p.radius = 1.4;
    const rest = Array.from({ length: s.count }, (_, i) => tip(s, i)[1]);
    for (let i = 0; i < 60; i++) s.step(calm, p);
    p.active = false;
    for (let i = 0; i < 400; i++) s.step(calm, p);
    let worst = 0;
    for (let i = 0; i < s.count; i++) {
      const t = tip(s, i);
      worst = Math.max(worst, Math.abs(t[0] - s.roots.pos[i * 3]!) +
        Math.abs(t[2] - s.roots.pos[i * 3 + 2]!));
    }
    expect(rest.length).toBe(s.count);
    expect(worst).toBeLessThan(0.15);
  });

  it("the gust is the same for the same time and place", () => {
    expect(gust(2.5, 1, -1)).toBe(gust(2.5, 1, -1));
    expect(gust(2.5, 1, -1)).not.toBe(gust(3.5, 1, -1));
  });

  it("advance spends clock time in fixed steps, at most three a frame", () => {
    const s = createStrands(OPTS);
    expect(s.advance(0.001, WIND, NO_PTR())).toBe(0);
    expect(s.advance(STEP * 2.2, WIND, NO_PTR())).toBe(2);
    expect(s.advance(5, WIND, NO_PTR())).toBe(3);
  });
});

describe("surface roots", () => {
  it("sit on the dome with unit normals, over the equator", () => {
    const r = surfaceRoots({ kind: "dome", radius: 1.5 }, 200, 3);
    for (let i = 0; i < 200; i++) {
      expect(Math.hypot(r.pos[i * 3]!, r.pos[i * 3 + 1]!, r.pos[i * 3 + 2]!))
        .toBeCloseTo(1.5, 4);
      expect(Math.hypot(r.normal[i * 3]!, r.normal[i * 3 + 1]!,
        r.normal[i * 3 + 2]!)).toBeCloseTo(1, 4);
      expect(r.pos[i * 3 + 1]).toBeGreaterThanOrEqual(0);
    }
  });

  it("are the same for the same seed and differ for another", () => {
    const a = surfaceRoots({ kind: "plane", width: 2, depth: 2 }, 20, 5);
    const b = surfaceRoots({ kind: "plane", width: 2, depth: 2 }, 20, 5);
    const c = surfaceRoots({ kind: "plane", width: 2, depth: 2 }, 20, 6);
    expect(Array.from(a.pos)).toEqual(Array.from(b.pos));
    expect(Array.from(a.pos)).not.toEqual(Array.from(c.pos));
  });
});

describe("the plan", () => {
  it("caps the strands and the points a tier may draw", () => {
    const d = planStrands(DESK, { count: 1e6, points: 99 })!;
    const p = planStrands(PHONE, { count: 1e6, points: 99 })!;
    expect([d.count, d.points]).toEqual([STRAND_CAP.full, POINT_CAP.full]);
    expect([p.count, p.points]).toEqual([STRAND_CAP.phone, POINT_CAP.phone]);
    expect(STRAND_CAP.phone).toBeLessThan(STRAND_CAP.full);
  });

  it("never asks for less than one strand of two points", () => {
    expect(capStrands("full", { count: 0, points: 0 }))
      .toEqual({ count: 1, points: 2 });
  });

  it("names the form: full, phone, or a still for reduced motion", () => {
    expect(planStrands(DESK)!.form).toBe("full");
    expect(planStrands(PHONE)!.form).toBe("phone");
    expect(planStrands({ ...DESK, reducedMotion: true })!.form)
      .toBe("still");
    expect(planStrands({ ...PHONE, reducedMotion: true })!.tier)
      .toBe("phone");
  });

  it("gives no plan without WebGL or with a data saver (poster stays)", () => {
    expect(planStrands({ ...DESK, webgl: false })).toBeNull();
    expect(planStrands({ ...DESK, saveData: true })).toBeNull();
  });
});
