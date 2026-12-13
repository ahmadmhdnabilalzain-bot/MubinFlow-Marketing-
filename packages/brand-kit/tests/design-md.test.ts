import { describe, expect, it } from "vitest";
import { designMd } from "../src";
import { sidra } from "./brands";

describe("designMd", () => {
  const md = designMd(sidra);
  it("lists roles, pairs, type, scales and rules", () => {
    for (const h of ["## Colour roles", "## Approved pairs", "## Type",
      "## Spacing", "## Radius", "## Motion", "## Do and don't"]) {
      expect(md).toContain(h);
    }
    expect(md).toContain("`#1F4D3A` (primary)");
  });
  it("reads each pair by both tests", () => {
    expect(md).toMatch(/`green` on `cream` for text: \d+\.\d\d:1, Lc/);
  });
  it("is deterministic and honours extras", () => {
    expect(designMd(sidra)).toBe(md);
    expect(designMd(sidra, { space: 4 })).toContain("Base unit 4px");
  });
  it("says so when type is not chosen", () => {
    const bare = { ...sidra, type: undefined };
    expect(designMd(bare)).toContain("not chosen yet");
  });
});
