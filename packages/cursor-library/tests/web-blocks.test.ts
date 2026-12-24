import { describe, expect, it } from "vitest";
import { MARKETING_CURSORS } from "../src/cursors";
import { WEB_BLOCKS } from "../src";
import { checkDescriptor, validateValue }
  from "../../site-runtime/src/web-blocks";

describe("the cursor-piece block", () => {
  const d = WEB_BLOCKS[0]!;
  it("is a listable descriptor", () => {
    expect(WEB_BLOCKS).toHaveLength(1);
    expect(checkDescriptor(d)).toEqual([]);
  });
  it("offers every cursor but those that draw an object or a liquid", () => {
    // what is left: marks, type, and lenses over a real picture
    const kept = ["bit-arrow", "text-flag", "shockwave", "flashlight",
      "crosshair", "dot-ring", "figma", "magnetic", "liquid-glass",
      "liquid-glass-trail", "variable-type"];
    const offered = d.props.properties!["cursor"]!.enum as string[];
    expect([...offered].sort()).toEqual([...kept].sort());
    expect(MARKETING_CURSORS).toHaveLength(41);
    for (const { id } of MARKETING_CURSORS.filter((c) =>
      !kept.includes(c.id))) {
      expect(validateValue(d.props, { cursor: id })).not.toEqual([]);
    }
  });
  it("refuses an unknown id and a stray prop", () => {
    expect(validateValue(d.props, { cursor: "teapot" })).not.toEqual([]);
    expect(validateValue(d.props, { cursor: "dot-ring", on: 1 }))
      .not.toEqual([]);
    expect(validateValue(d.props, { cursor: "dot-ring", tune: { size: 1 } }))
      .toEqual([]);
  });
});
