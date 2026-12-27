// The social order's own job on the real seams, three designed posts: one
// design that always fails holds its own piece alone, and nothing plain is
// sent for it; one that fails once goes out designed.
import { describe, expect, it } from "vitest";
import { notWhole } from "../src/social-whole";
import { copy, made, slide } from "./design-road-kit";

describe("a design that fails", () => {
  it("always: that piece alone is held, the others are made", async () => {
    const { pieces, tries } = await made((id) => id === "p1");
    expect(pieces.map((p) => p.files)).toEqual([[], ["p2-designed.png"],
      ["p3-designed.png"]]);
    expect(notWhole(pieces[0] as never)).toContain("design asked for");
    expect(notWhole(pieces[1] as never)).toBeNull();
    expect(tries.p1).toBe(3);
  }, 60_000);

  it("once: it is tried again and goes out designed", async () => {
    const { pieces, tries } = await made((id, nth) => nth === 1);
    expect(pieces.map((p) => p.files[0])).toEqual(["p1-designed.png",
      "p2-designed.png", "p3-designed.png"]);
    expect(tries.p1).toBe(2);
  }, 60_000);

  it.each([["post", {}], ["carousel", { kind: "carousel", design: { family:
    "poster",
      shape: "4:5", copy, slides: [slide, slide] } }]])(
    "of a %s holds only that piece", async (_kind, first) => {
      const { pieces } = await made((id) => id === "p1", first);
      expect(pieces.map((p) => p.files)).toEqual([[], ["p2-designed.png"],
        ["p3-designed.png"]]);
    }, 60_000);

  it("on the one-at-a-time road holds that piece, and the next are asked",
    async () => {
      const { pieces } = await made((id) => id === "p1", {}, true);
      expect(pieces.map((p) => p.files)).toEqual([[], ["p2-designed.png"],
        ["p3-designed.png"]]);
    }, 60_000);
});
