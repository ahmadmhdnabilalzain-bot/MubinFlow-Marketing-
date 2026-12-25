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
    const drawn = ["y2k-bunny", "y2k-cherry", "kitty", "peepers",
      "butterfly", "eyes", "bit-pencil", "spring-chain", "y2k-arrow",
      "bit-heart", "y2k-heart-arrow", "y2k-star", "cloth",
      // liquids drawn in code
      "fluid-smoke", "ink-fluid"];
    const offered = d.props.properties!["cursor"]!.enum;
    expect(offered).toEqual(MARKETING_CURSORS.map((c) => c.id)
      .filter((id) => !drawn.includes(id)));
    expect(MARKETING_CURSORS).toHaveLength(41);
    for (const cursor of drawn) {
      expect(validateValue(d.props, { cursor })).not.toEqual([]);
    }
  });
  it("refuses an unknown id and a stray prop", () => {
    expect(validateValue(d.props, { cursor: "teapot" })).not.toEqual([]);
    expect(validateValue(d.props, { cursor: "silky", on: 1 }))
      .not.toEqual([]);
    expect(validateValue(d.props, { cursor: "silky", tune: { size: 1 } }))
      .toEqual([]);
  });
});
