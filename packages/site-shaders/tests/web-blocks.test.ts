import { describe, expect, it } from "vitest";
import { WEB_BLOCKS, FX_PIECE_NAMES, FX_CARD_NAMES,
  MARKETING_EFFECT_NAMES } from "../src";
import { checkDescriptor, validateValue }
  from "../../site-runtime/src/web-blocks";

describe("the fx-piece block", () => {
  const d = WEB_BLOCKS[0]!;
  it("is a listable descriptor", () => {
    expect(WEB_BLOCKS).toHaveLength(1);
    expect(checkDescriptor(d)).toEqual([]);
  });
  it("names only effects the library draws", () => {
    for (const n of FX_PIECE_NAMES) {
      expect(MARKETING_EFFECT_NAMES).toContain(n);
    }
    for (const n of FX_CARD_NAMES) expect(FX_PIECE_NAMES).toContain(n);
  });
  it("refuses an unknown name, a stray prop and a bad colour", () => {
    expect(validateValue(d.props, { name: "teapot" })).not.toEqual([]);
    expect(validateValue(d.props, { name: "tilt", on: 1 })).not.toEqual([]);
    expect(validateValue(d.props, { name: "tilt", colours: ["red"] }))
      .not.toEqual([]);
    expect(validateValue(d.props, { name: "tilt",
      colours: ["#10151c", "#2b3fff"] })).toEqual([]);
  });
  it("refuses the light beams, which are drawn by code", () => {
    expect(validateValue(d.props, { name: "beams" })).not.toEqual([]);
  });
  it("refuses every piece that draws a solid object", () => {
    for (const name of ["blob", "glass", "sculpt", "star", "orb"]) {
      expect(validateValue(d.props, { name })).not.toEqual([]);
    }
  });
});
