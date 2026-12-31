import { describe, expect, it } from "vitest";
import {
  MARKETING_LOOKS, 
  marketingRender, marketingSampleScene,
} from "../src";

const big = marketingSampleScene(480, 624);




describe("a control moves its page", () => {
  it("columns changes the glyph grid and so the text export", () => {
    const few = marketingRender("arena-glyph", big,
      { nums: { columns: 40 } }, 1);
    const many = marketingRender("arena-glyph", big,
      { nums: { columns: 160 } }, 1);
    const w = (t: string) => Math.max(...t.split("\n").map((x) => x.length));
    expect(w(many.txt ?? "")).toBeGreaterThan(w(few.txt ?? ""));
    expect(w(few.txt ?? "")).toBeLessThanOrEqual(40);
  });
});
