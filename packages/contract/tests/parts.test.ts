// A text longer than one answer is read in numbered parts, from one kept
// copy, to its last word.
import { describe, expect, it } from "vitest";
import { marketingFirstPart, marketingNextPart } from "../src/marketing-parts";

const long = Array.from({ length: 900 }, (_, i) => `line ${i} of it.`)
  .join("\n") + `\n${"x".repeat(700)} LASTWORD`;

describe("a long text read in parts", () => {
  it("names how many parts and gives every character once", () => {
    const run = {};
    const first = marketingFirstPart(run, "k", long, 500);
    expect(first.part).toBe(1);
    expect(first.parts).toBeGreaterThan(2);
    const got = [first.text];
    for (let n = 2; n <= first.parts; n += 1) {
      const next = marketingNextPart(run, "k", n)!;
      expect([next.part, next.parts]).toEqual([n, first.parts]);
      got.push(next.text);
    }
    expect(got.join("")).toBe(long);
    expect(got.every((t) => t.length <= 500)).toBe(true);
    expect(got.at(-1)!.endsWith("LASTWORD")).toBe(true);
  });

  it("has no part that was never kept or does not exist", () => {
    const run = {};
    expect(marketingNextPart(run, "k", 2)).toBeNull();
    marketingFirstPart(run, "k", "short", 500);
    expect(marketingNextPart(run, "k", 2)).toBeNull();
    expect(marketingNextPart({}, "k", 1)).toBeNull();
  });
});
