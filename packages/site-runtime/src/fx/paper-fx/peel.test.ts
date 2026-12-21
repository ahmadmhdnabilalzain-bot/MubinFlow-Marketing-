import { describe, expect, it } from "vitest";
import {
  distFromStart, foldOf, peelAngle, peelShapes, restFold,
} from "./peel";
import { within } from "./geometry";

const S = { w: 300, h: 160 };

describe("peel angle follows the drag", () => {
  it("is zero at the edge and 180 at half the width", () => {
    expect(peelAngle(foldOf(0, S), S)).toBe(0);
    expect(peelAngle(foldOf(150, S), S)).toBe(180);
    expect(peelAngle(foldOf(75, S), S)).toBeCloseTo(90, 6);
  });
  it("grows with every pixel dragged, and stops at the limit", () => {
    let last = -1;
    for (let d = 0; d <= 150; d += 5) {
      const a = peelAngle(foldOf(d, S), S);
      expect(a).toBeGreaterThan(last);
      last = a;
    }
    expect(peelAngle(foldOf(900, S), S)).toBe(180);
    expect(peelAngle(foldOf(-40, S), S)).toBe(0);
  });
  it("puts the fold line where the pointer is", () => {
    const sh = peelShapes(foldOf(60, S), S, false);
    expect(sh.base[0]!.x).toBe(60);
    expect(sh.flap[0]!.x).toBe(60);
  });
});

describe("peel rests at release", () => {
  it("keeps the fold the pointer left it at", () => {
    for (const d of [10, 40, 77, 120, 150]) {
      const f = foldOf(d, S);
      expect(restFold(f, S)).toBe(f);
    }
  });
  it("lays a hardly lifted corner back down", () => {
    expect(restFold(foldOf(1, S), S)).toBe(0);
    expect(restFold(foldOf(0, S), S)).toBe(0);
  });
  it("draws the same shapes after release as at release", () => {
    const f = foldOf(88, S);
    expect(peelShapes(restFold(f, S), S, false)).toEqual(
      peelShapes(f, S, false));
  });
});

describe("pieces never leave the container", () => {
  it("keeps sticker and flap inside the card at every fold", () => {
    for (const rtl of [false, true]) {
      for (let d = -50; d <= 500; d += 7) {
        const sh = peelShapes(foldOf(d, S), S, rtl);
        expect(within(sh.base, S)).toBe(true);
        expect(within(sh.flap, S)).toBe(true);
      }
    }
  });
  it("keeps the flap inside the card for a narrow phone card", () => {
    const n = { w: 120, h: 80 };
    for (let d = 0; d <= 200; d += 3) {
      expect(within(peelShapes(foldOf(d, n), n, true).flap, n)).toBe(true);
    }
  });
});

describe("right to left peels from the start edge", () => {
  it("measures the drag from the right edge", () => {
    expect(distFromStart(100, 0, 300, false)).toBe(100);
    expect(distFromStart(300, 0, 300, true)).toBe(0);
    expect(distFromStart(200, 0, 300, true)).toBe(100);
  });
  it("lifts the right side, and leaves the left side standing", () => {
    const f = foldOf(100, S);
    const ltr = peelShapes(f, S, false), rtl = peelShapes(f, S, true);
    expect(Math.min(...ltr.base.map((p) => p.x))).toBe(100);
    expect(Math.max(...rtl.base.map((p) => p.x))).toBe(S.w - 100);
    expect(Math.min(...rtl.base.map((p) => p.x))).toBe(0);
  });
  it("gives the same angle either way for the same drag", () => {
    expect(peelShapes(90, S, true).angle).toBe(peelShapes(90, S, false).angle);
  });
});
