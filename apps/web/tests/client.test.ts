import { describe, expect, it } from "vitest";
import { frameFor } from "../src/client/frames";
import { madeUpMonth, monthVerdict } from "../src/client/figures";

const month = (lift: number, elapsed = 10) => madeUpMonth({
  kind: "reach", start: "2026-12-01", days: 30, elapsed, baseline: 100,
  target30: 200, lift });

describe("the month in plain words", () => {
  it("says too early before three days", () => {
    expect(monthVerdict(month(1, 2)).verdict).toBe("too-early");
  });
  it("says ahead, on course or behind against the target", () => {
    expect(monthVerdict(month(2)).verdict).toBe("ahead");
    expect(monthVerdict(month(1)).verdict).toBe("on-course");
    expect(monthVerdict(month(0.3)).verdict).toBe("behind");
  });
  it("draws the same made-up month every time", () => {
    expect(month(1)).toEqual(month(1));
  });
});

describe("the frame of a piece", () => {
  it("is tall for a reel and a story, wide for a long film", () => {
    expect(frameFor("instagram", "short-video").ratio).toBeCloseTo(9 / 16);
    expect(frameFor("youtube", "long-video").ratio).toBeCloseTo(16 / 9);
  });
  it("is square when the platform is not known", () => {
    expect(frameFor("nowhere", "image")).toEqual({ ratio: 1,
      chrome: "plain" });
  });
});
