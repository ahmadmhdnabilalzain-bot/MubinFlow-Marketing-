import { describe, expect, it } from "vitest";
import type { Env } from "../../capabilities";
import { nextIndex } from "./common";
import { dockScale, dockWanted } from "./dock";
import { gooeyChoice, gooeySvg } from "./gooey";
import {
  edgeOffset, entryEdge, flowingMode, marqueeReverse,
} from "./flowing";

const env = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, coarsePointer: false, saveData: false, webgl: true,
  lowMemory: false, width: 1440, dpr: 1, ...o,
});

describe("keyboard order", () => {
  it("moves one item with the arrows and stops at the ends", () => {
    expect(nextIndex("ArrowRight", 0, 5, false)).toBe(1);
    expect(nextIndex("ArrowLeft", 0, 5, false)).toBe(0);
    expect(nextIndex("ArrowRight", 4, 5, false)).toBe(4);
    expect(nextIndex("ArrowDown", 2, 5, false)).toBe(3);
    expect(nextIndex("Home", 3, 5, false)).toBe(0);
    expect(nextIndex("End", 1, 5, false)).toBe(4);
    expect(nextIndex("x", 1, 5, false)).toBe(1);
  });
  it("follows reading order in a right-to-left row", () => {
    expect(nextIndex("ArrowRight", 2, 5, true)).toBe(1);
    expect(nextIndex("ArrowLeft", 2, 5, true)).toBe(3);
    expect(nextIndex("ArrowDown", 2, 5, true)).toBe(3);
  });
  it("visits all five items from Home by repeated forward keys", () => {
    const seen = [0];
    for (let i = 0; i < 4; i++) {
      seen.push(nextIndex("ArrowRight", seen.at(-1)!, 5, false));
    }
    expect(seen).toEqual([0, 1, 2, 3, 4]);
  });
});

describe("dock", () => {
  it("is biggest at the pointer and falls to 1 at the radius", () => {
    expect(dockScale(0, 140, 1.7)).toBeCloseTo(1.7);
    expect(dockScale(140, 140, 1.7)).toBe(1);
    expect(dockScale(500, 140, 1.7)).toBe(1);
    expect(dockScale(-70, 140, 1.7)).toBeCloseTo(dockScale(70, 140, 1.7));
    expect(dockScale(30, 140, 1.7)).toBeGreaterThan(dockScale(90, 140, 1.7));
  });
  it("is off for coarse pointers and for reduced motion", () => {
    expect(dockWanted(env())).toBe(true);
    expect(dockWanted(env({ coarsePointer: true }))).toBe(false);
    expect(dockWanted(env({ reducedMotion: true }))).toBe(false);
  });
});

describe("gooey", () => {
  it("falls back to a plain pill without filter support", () => {
    expect(gooeyChoice(env(), true)).toEqual({ mode: "goo", animate: true });
    expect(gooeyChoice(env(), false)).toEqual(
      { mode: "plain", animate: true });
  });
  it("is plain and still for reduced motion", () => {
    expect(gooeyChoice(env({ reducedMotion: true }), true)).toEqual(
      { mode: "plain", animate: false });
  });
  it("builds a blur then a contrast matrix under the given id", () => {
    const svg = gooeySvg("g1", 7);
    expect(svg).toContain('id="g1"');
    expect(svg).toContain('stdDeviation="7"');
    expect(svg.indexOf("feGaussianBlur"))
      .toBeLessThan(svg.indexOf("feColorMatrix"));
  });
});

describe("flowing menu", () => {
  it("enters by the nearest edge", () => {
    const r = { top: 100, height: 80 };
    expect(entryEdge(110, r)).toBe("top");
    expect(entryEdge(170, r)).toBe("bottom");
    expect(edgeOffset("top")).toBeLessThan(-100);
    expect(edgeOffset("bottom")).toBeGreaterThan(100);
  });
  it("is still for reduced motion and coarse pointers", () => {
    expect(flowingMode(env())).toBe("flow");
    expect(flowingMode(env({ reducedMotion: true }))).toBe("static");
    expect(flowingMode(env({ coarsePointer: true }))).toBe("static");
  });
  it("runs the marquee the other way in a right-to-left row", () => {
    expect(marqueeReverse(false)).toBe(false);
    expect(marqueeReverse(true)).toBe(true);
  });
});
