import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { WEBCAM_GRID_CSS } from "./css";

// The page's dark void sits in #070709-#0D0D11 (4sf): the grid's own
// backdrop is that void, in the stylesheet and on the canvas.
const hex = (c: string) => [1, 3, 5].map(
  (i) => parseInt(c.slice(i, i + 2), 16));
const inBand = (c: string) => hex(c).every((v, i) =>
  v >= [7, 7, 9][i]! && v <= [13, 13, 17][i]!);

describe("the webcam grid's backdrop", () => {
  it("is the void colour in its stylesheet", () => {
    const bg = WEBCAM_GRID_CSS.match(/background:(#[0-9a-f]{6})/i);
    expect(bg).not.toBeNull();
    expect(inBand(bg![1]!)).toBe(true);
  });
  it("is the void colour on its canvas", () => {
    const src = readFileSync(new URL("./grid.ts", import.meta.url), "utf8");
    const fill = src.match(/fillStyle = "(#[0-9a-f]{6})"/i);
    expect(fill).not.toBeNull();
    expect(inBand(fill![1]!)).toBe(true);
  });
});
