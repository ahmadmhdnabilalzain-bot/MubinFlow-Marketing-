// A split kept from the 16-video package (8 and 8) must not stretch
// today's month of 12 videos (5dj).
import { describe, expect, it } from "vitest";
import { withSplit } from "../src/social-split";

const NOW = { static: 6, carousel: 6, motion: 6, cinematic: 6 };
const sum = (m: object) => Object.values(m).reduce((a, b) => a + b, 0);

describe("a video split of the old size", () => {
  it("is left out: the month keeps 24 pieces", () => {
    expect(withSplit(NOW, { motion: 8, cinematic: 8 })).toEqual(NOW);
  });
  it("of today's size is still the client's", () => {
    expect(sum(withSplit(NOW, { motion: 2, cinematic: 10 })!)).toBe(24);
    expect(withSplit(NOW, { motion: 2, cinematic: 10 })!.motion).toBe(2);
  });
  it("still serves an order filed with 16 videos", () => {
    const old = { static: 6, carousel: 8, motion: 8, cinematic: 8 };
    expect(withSplit(old, { motion: 6, cinematic: 10 })!.cinematic)
      .toBe(10);
  });
});
