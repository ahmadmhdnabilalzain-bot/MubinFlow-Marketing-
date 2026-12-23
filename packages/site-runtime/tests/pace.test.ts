// A scene that drops to 20 frames a second steps down until it holds.
import { describe, expect, it } from "vitest";
import { pace } from "../src/shaders/pace";

const run = (p: ReturnType<typeof pace>, ms: number, frames: number,
  from = 1) => {
  for (let i = 0; i < frames; i++) p.frame(from + i * ms);
};

describe("a running scene's pace", () => {
  it("steps down at 20 frames a second, to a floor", () => {
    const p = pace();
    run(p, 50, 46);
    expect(p.scale()).toBe(0.75);
    run(p, 50, 2000, 5000);
    expect(p.scale()).toBe(0.25);
  });

  it("holds at 30 and above, and ignores a stall", () => {
    const p = pace();
    run(p, 1000 / 30, 200);
    run(p, 1000 / 60, 200, 20_000);
    run(p, 900, 100, 90_000);
    expect(p.scale()).toBe(1);
  });
});
