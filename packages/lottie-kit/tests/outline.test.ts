import { describe, expect, it } from "vitest";
import { outlineShape, pathToBeziers, validate, animation } from "../src";

describe("outline to bezier shapes", () => {
  it("reads a closed square as one closed path of four points", () => {
    const [b] = pathToBeziers("M0 0 L10 0 L10 10 L0 10 Z");
    expect(b!.c).toBe(true);
    expect(b!.v).toEqual([[0, 0], [10, 0], [10, 10], [0, 10]]);
  });

  it("keeps cubic handles as tangents relative to their vertex", () => {
    const [b] = pathToBeziers("M0 0 C0 5 5 10 10 10");
    expect(b!.c).toBe(false);
    expect(b!.o[0]).toEqual([0, 5]);
    expect(b!.i[1]).toEqual([-5, 0]);
  });

  it("raises a quadratic to the cubic that draws the same curve", () => {
    const [b] = pathToBeziers("M0 0 Q6 0 6 6");
    expect(b!.o[0]).toEqual([4, 0]);
    expect(b!.i[1]).toEqual([0, -4]);
  });

  it("reads relative commands and a close that returns by curve", () => {
    const [b] = pathToBeziers("m0 0 h10 v10 c-5 5 -10 0 -10 -10 z");
    expect(b!.v).toEqual([[0, 0], [10, 0], [10, 10]]);
    expect(b!.c).toBe(true);
    expect(b!.i[0]).toEqual([0, 10]);
  });

  it("splits subpaths so holes stay holes", () => {
    const bs = pathToBeziers("M0 0 L9 0 L9 9 Z M2 2 L2 4 L4 4 Z");
    expect(bs).toHaveLength(2);
  });

  it("refuses an arc in words", () => {
    expect(() => pathToBeziers("M0 0 A5 5 0 0 1 10 0")).toThrow(/Arc/);
  });

  it("refuses a command with the wrong number of values", () => {
    expect(() => pathToBeziers("M0 0 L5")).toThrow(/wrong number/);
  });

  it("makes a filled group a layer can hold", () => {
    const shape = outlineShape("word", { d: "M0 0 L9 0 L9 9 Z" }, "#112233");
    const file = animation({ name: "t", width: 20, height: 20, fps: 30,
      frames: 10 }, [{ name: "l", shapes: [shape] }]);
    expect(validate(file)).toEqual([]);
    expect(JSON.stringify(file)).toContain("\"ty\":\"fl\"");
  });

  it("refuses an empty outline", () => {
    expect(() => outlineShape("w", { d: "" }, "#000000")).toThrow(/no shapes/);
  });
});
