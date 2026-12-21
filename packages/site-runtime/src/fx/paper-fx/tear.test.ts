import { describe, expect, it } from "vitest";
import {
  stubPose, stubWish, tearEdge, tearProgress, tearRest, tearShapes,
} from "./tear";
import { inRect, placed, within } from "./geometry";

const S = { w: 300, h: 160 };
const edge = tearEdge(24, 3, 7);

describe("tear edge", () => {
  it("is the same every time for the same seed", () => {
    expect(tearEdge(24, 3, 7)).toEqual(edge);
    expect(tearEdge(24, 3, 8)).not.toEqual(edge);
  });
  it("wobbles within its amplitude and starts on the line", () => {
    expect(edge[0]).toBe(0);
    expect(Math.max(...edge.map(Math.abs))).toBeLessThanOrEqual(3);
  });
});

describe("tear progress", () => {
  it("follows the drag down the ticket", () => {
    expect(tearProgress(0, 160)).toBe(0);
    expect(tearProgress(80, 160)).toBe(0.5);
    expect(tearProgress(999, 160)).toBe(1);
    expect(tearProgress(-5, 160)).toBe(0);
  });
  it("finishes past the half way and knits back before it", () => {
    expect(tearRest(0.49)).toBe(0);
    expect(tearRest(0.5)).toBe(1);
    expect(tearRest(0.9)).toBe(1);
  });
});

describe("pieces never leave the container", () => {
  it("keeps both torn pieces inside the ticket at every progress", () => {
    for (const rtl of [false, true]) {
      for (let i = 0; i <= 40; i++) {
        const sh = tearShapes(S, 75, i / 40, edge, rtl);
        expect(within(sh.stub, S)).toBe(true);
        expect(within(sh.body, S)).toBe(true);
      }
    }
  });
  it("keeps the dropped stub inside any container it is given", () => {
    const o = { left: 100, top: 80 };
    const sizes = [S, { w: 120, h: 80 }, { w: 500, h: 300 }];
    for (const rtl of [false, true]) {
      for (const s of sizes) {
        for (const slack of [0, 10, 40, 200]) {
          for (let i = 0; i <= 10; i++) {
            const perf = s.w * 0.25;
            const box = { left: o.left - slack, top: o.top - slack,
              w: s.w + 2 * slack, h: s.h + 2 * slack };
            const pose = stubPose(i / 10, perf, s, rtl, box, o);
            const left = rtl ? o.left + s.w - perf : o.left;
            const piece = { left, top: o.top, w: perf, h: s.h };
            expect(inRect(placed(piece, pose), box)).toBe(true);
          }
        }
      }
    }
  });
  it("holds the stub still when the container has no room", () => {
    const o = { left: 0, top: 0 };
    const pose = stubPose(1, 75, S, false,
      { left: 0, top: 0, w: S.w, h: S.h }, o);
    expect(pose).toEqual({ dx: 0, dy: 0, deg: 0 });
  });
  it("lets the stub drop and turn when there is room", () => {
    const o = { left: 100, top: 100 };
    const pose = stubPose(1, 75, S, false,
      { left: 0, top: 0, w: 700, h: 500 }, o);
    expect(pose).toEqual(stubWish(1, S, false));
  });
});

describe("right to left tears from the start edge", () => {
  it("cuts the stub from the right and turns it the other way", () => {
    const sh = tearShapes(S, 75, 1, edge, true);
    expect(Math.min(...sh.stub.map((p) => p.x))).toBeGreaterThanOrEqual(
      S.w - 75 - 3 - 1e-6);
    expect(Math.max(...sh.stub.map((p) => p.x))).toBe(S.w);
    expect(stubWish(1, S, true).deg).toBe(-stubWish(1, S, false).deg);
    expect(stubWish(1, S, true).dx).toBeGreaterThan(0);
  });
});
