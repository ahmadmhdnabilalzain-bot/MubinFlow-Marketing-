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

  it("reflects the previous handle after a relative cubic", () => {
    // c ends at (10,10) with its second handle at (5,10); the smooth
    // s then starts with the mirror of that handle: (15,10)
    const [b] = pathToBeziers("M0 0 c0 5 5 10 10 10 s5 0 10 -10");
    expect(b!.v[1]).toEqual([10, 10]);
    expect(b!.o[1]).toEqual([5, 0]);
    expect(b!.i[2]).toEqual([-5, 10]);
    expect(b!.v[2]).toEqual([20, 0]);
  });

  it("reflects after a relative smooth cubic in a chain", () => {
    const [b] = pathToBeziers("M0 0 s5 0 10 10 s5 0 10 -10");
    // the first s ends at (10,10) with its second handle at (5,0); the
    // second s starts with the mirror of that handle: (15,20)
    expect(b!.o[1]).toEqual([5, 10]);
  });

  it("takes the current point as the handle after a quadratic", () => {
    const [b] = pathToBeziers("M0 0 Q5 0 5 5 S10 10 10 10");
    expect(b!.o[1]).toEqual([0, 0]);
  });

  it("takes the current point as the control after a cubic then T", () => {
    const [b] = pathToBeziers("M0 0 C0 5 5 10 10 10 T20 10");
    // its control is the current point (10,10), so the first handle
    // is no handle at all; a mirrored cubic handle would be (10,15)
    expect(b!.o[1]).toEqual([0, 0]);
  });

  it("draws no empty path for a stray or doubled close", () => {
    expect(pathToBeziers("Z")).toEqual([]);
    const bs = pathToBeziers("M0 0 L5 0 L5 5 Z Z");
    expect(bs).toHaveLength(1);
    expect(bs.every((x) => x.v.length > 0)).toBe(true);
  });

  it("starts a new path at the start point after a close", () => {
    const bs = pathToBeziers("M3 3 L8 3 L8 8 Z l2 0 l0 2");
    expect(bs).toHaveLength(2);
    expect(bs[1]!.v[0]).toEqual([3, 3]);
  });
});
