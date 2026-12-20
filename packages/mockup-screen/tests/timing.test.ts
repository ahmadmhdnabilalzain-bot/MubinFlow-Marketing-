import { describe, expect, it } from "vitest";
import { screenFrameIndex, screenPlaySeconds, type ScreenTiming }
  from "../src/index";

const T = (o: Partial<ScreenTiming> = {}): ScreenTiming => (
  { frames: 4, fps: 2, speed: 1, end: "loop", ...o });

describe("which recording frame is on the screen", () => {
  it("steps through the frames at the decode rate", () => {
    const a = [0, 0.5, 1, 1.5].map((t) => screenFrameIndex(T(), t));
    expect(a).toEqual([0, 1, 2, 3]);
  });
  it("loop returns to the start", () => {
    const a = [2, 2.5, 3].map((t) => screenFrameIndex(T(), t));
    expect(a).toEqual([0, 1, 2]);
  });
  it("hold stays on the last frame", () => {
    const a = [2, 5, 50].map((t) => screenFrameIndex(T({ end: "hold" }), t));
    expect(a).toEqual([3, 3, 3]);
  });
  it("pingpong runs forward then back", () => {
    const a = Array.from({ length: 8 }, (_, i) => screenFrameIndex(
      T({ end: "pingpong" }), i / 2));
    expect(a).toEqual([0, 1, 2, 3, 2, 1, 0, 1]);
  });
  it("speed plays the recording faster or slower", () => {
    expect(screenFrameIndex(T({ speed: 2, end: "hold" }), 0.5)).toBe(2);
    expect(screenFrameIndex(T({ speed: 0.5, end: "hold" }), 1)).toBe(1);
    expect(screenPlaySeconds(T({ speed: 2 }))).toBe(1);
  });
  it("one frame holds whatever the end", () => {
    for (const end of ["loop", "hold", "pingpong"] as const) {
      expect(screenFrameIndex(T({ frames: 1, end }), 9)).toBe(0);
    }
  });
  it("refuses an empty recording", () => {
    expect(() => screenFrameIndex(T({ frames: 0 }), 0)).toThrow(/no frames/);
  });
});
