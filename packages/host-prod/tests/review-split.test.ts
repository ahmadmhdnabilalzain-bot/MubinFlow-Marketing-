// A form filed with the old 8 and 8 split must not stretch today's
// package-2 month beyond its 24 pieces (5dj).
import { describe, expect, it } from "vitest";
import { mixForForm, piecesForPackage } from "../src/social-form";

const sum = (m: object) => Object.values(m).reduce((a, b) => a + b, 0);

describe("a stored form with a split of the old size", () => {
  it("still makes the package's count", () => {
    const m = mixForForm({ package: 2,
      videoSplit: { motion: 8, cinematic: 8 } });
    expect(sum(m)).toBe(piecesForPackage(2));
  });
});
