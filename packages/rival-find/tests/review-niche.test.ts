import { describe, expect, it } from "vitest";
import { lines, nicheScore } from "../src/niche";

describe("lines of business", () => {
  it.each([["Puzzles", "toy"], ["Games", "toy"], ["Bottles", "feeding"],
    ["Wardrobes", "furniture"], ["Cradles", "bed"],
    ["Mattresses", "bed"]])("reads the plural %s", (word, line) => {
    expect(lines(word)).toEqual([line]);
  });

  it("compares a trade with no listed words by its own words", () => {
    expect(nicheScore(["coffee beans", "espresso machines"],
      ["Coffee Beans", "Espresso Machine"]).score).toBe(1);
    expect(nicheScore(["coffee beans"], ["car tyres"]).score).toBe(0);
    expect(nicheScore(["قهوة مختصة"], ["قهوة مختصة"]).score).toBe(1);
  });
});
