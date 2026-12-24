import { describe, expect, it } from "vitest";
import { clock, keyStep, neighbours, stepIndex, swipeStep }
  from "../src/lib/viewer";
import { atRest, spring, stepSpring } from "../src/lib/spring";

describe("the viewer's arithmetic", () => {
  it("goes round the ends", () => {
    expect([stepIndex(0, -1, 3), stepIndex(2, 1, 3)]).toEqual([2, 0]);
  });
  it("mirrors keys and swipes where reading runs leftwards", () => {
    expect(keyStep("ArrowRight", false)).toBe(1);
    expect(keyStep("ArrowRight", true)).toBe(-1);
    expect(keyStep("Enter", false)).toBe(0);
    expect(swipeStep(-80, 5, false)).toBe(1);
    expect(swipeStep(-80, 5, true)).toBe(-1);
  });
  it("ignores a short drag and a scroll", () => {
    expect(swipeStep(30, 0, false)).toBe(0);
    expect(swipeStep(60, 120, false)).toBe(0);
  });
  it("names both neighbours once, never itself", () => {
    expect(neighbours(0, 5)).toEqual([1, 4]);
    expect(neighbours(0, 2)).toEqual([1]);
    expect(neighbours(0, 1)).toEqual([]);
  });
  it("writes a film's time", () => {
    expect([clock(0), clock(65.9)]).toEqual(["0:00", "1:05"]);
  });
});

describe("the spring", () => {
  const run = (s = spring(0), to = 100, seconds = 2) => {
    let now = { ...s, to };
    const seen: number[] = [];
    for (let t = 0; t < seconds; t += 1 / 60) {
      now = stepSpring(now, 1 / 60);
      seen.push(now.x);
    }
    return { now, seen };
  };
  it("comes to rest on its target without bouncing twice", () => {
    const { now, seen } = run();
    expect(atRest(now)).toBe(true);
    expect(Math.max(...seen)).toBeLessThan(110);
    expect(Math.min(...seen.slice(40))).toBeGreaterThan(98);
  });
  it("is turned round by a new target and keeps its speed", () => {
    let s = { ...spring(0), to: 100 };
    s = stepSpring(s, 0.064);
    const turned = stepSpring({ ...s, to: 0 }, 1 / 120);
    expect(turned.x).toBeGreaterThan(s.x);
    expect(turned.v).toBeLessThan(s.v);
  });
});
