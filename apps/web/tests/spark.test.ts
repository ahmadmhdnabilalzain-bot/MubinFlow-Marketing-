// The home's small line draws the real readings: a day with none breaks
// the line, never a zero; with fewer than two readings it draws nothing.
import { describe, expect, it } from "vitest";
import { pathOf } from "../src/components/client/spark";

describe("the spark line", () => {
  it("rises with the readings and ends on the latest", () => {
    const { d, last } = pathOf([1, 2, 3], 100, 30);
    expect(d.startsWith("M0 27")).toBe(true);
    expect(last).toEqual([100, 3]);
  });
  it("breaks at a day with no reading", () => {
    const { d } = pathOf([1, null, 3], 100, 30);
    expect(d.match(/M/g)).toHaveLength(2);
    expect(d).not.toContain("L");
  });
  it("draws nothing from fewer than two readings", () => {
    expect(pathOf([null, 5, null], 100, 30).d).toBe("");
  });
});
