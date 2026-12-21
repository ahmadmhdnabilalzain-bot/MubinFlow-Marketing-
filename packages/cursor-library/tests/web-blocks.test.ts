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
  it("offers exactly the 41 cursors by id", () => {
    expect(d.props.properties!["cursor"]!.enum)
      .toEqual(MARKETING_CURSORS.map((c) => c.id));
    expect(MARKETING_CURSORS).toHaveLength(41);
  });
  it("refuses an unknown id and a stray prop", () => {
    expect(validateValue(d.props, { cursor: "teapot" })).not.toEqual([]);
    expect(validateValue(d.props, { cursor: "silky", on: 1 }))
      .not.toEqual([]);
    expect(validateValue(d.props, { cursor: "silky", tune: { size: 1 } }))
      .toEqual([]);
  });
});
