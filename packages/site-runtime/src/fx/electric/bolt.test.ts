import { describe, expect, it } from "vitest";
import { makeBolt } from "./bolt";

const from = { x: 720, y: 0 }, to = { x: 760, y: 600 };

describe("makeBolt", () => {
  it("gives the same branches for the same seed", () => {
    expect(makeBolt(7, from, to)).toEqual(makeBolt(7, from, to));
  });
  it("gives a different bolt for a different seed", () => {
    expect(makeBolt(7, from, to)).not.toEqual(makeBolt(8, from, to));
  });
  it("forks into branches and keeps one main trunk", () => {
    const segs = makeBolt(7, from, to);
    expect(segs.some((s) => s.w < 1)).toBe(true);
    const trunk = segs.filter((s) => s.w === 1);
    expect(trunk[0]!.a).toEqual(from);
    expect(trunk[trunk.length - 1]!.b).toEqual(to);
  });
  it("is made of connected trunk pieces", () => {
    const trunk = makeBolt(3, from, to).filter((s) => s.w === 1);
    for (let i = 1; i < trunk.length; i++) {
      expect(trunk[i]!.a).toEqual(trunk[i - 1]!.b);
    }
  });
  it("keeps every point finite and near the strike line", () => {
    for (const s of makeBolt(11, from, to)) {
      for (const p of [s.a, s.b]) {
        expect(Number.isFinite(p.x + p.y)).toBe(true);
        expect(Math.abs(p.x - 740)).toBeLessThan(600);
      }
    }
  });
  it("draws nothing for a zero length strike", () => {
    expect(makeBolt(1, from, from)).toEqual([]);
  });
});
