import { describe, expect, it } from "vitest";
import { joinLines, joinParts, withPath } from "./marketing-fixture";

describe("fixture helpers", () => {
  it("joins pieces with a single space", () => {
    expect(joinLines(["a b", "c", "d"])).toBe("a b c d");
  });
  it("an empty piece is a blank line", () => {
    expect(joinLines(["a", "", "b c", "", "d"])).toBe("a\n\nb c\n\nd");
  });
  it("replaces $lines anywhere in a tree and leaves the rest", () => {
    const v = { a: { $lines: ["x", "y"] }, b: [{ $lines: ["p", "", "q"] }],
      c: 1, d: ["z"] };
    expect(joinParts(v)).toEqual({ a: "x y", b: ["p\n\nq"], c: 1,
      d: ["z"] });
  });
  it("withPath sets, deletes, and leaves the original alone", () => {
    const v = { a: { b: [1, 2] } };
    expect(withPath(v, "a.b.1", 9)).toEqual({ a: { b: [1, 9] } });
    expect(withPath(v, "a.b", undefined)).toEqual({ a: {} });
    expect(v).toEqual({ a: { b: [1, 2] } });
  });
});
