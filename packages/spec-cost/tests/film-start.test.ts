// Every film shot is costed from a prepared still, and its still is paid.
import { describe, expect, it } from "vitest";
import { planShots } from "../src";
import { pictureCount } from "../src/lines";
import { REEL } from "./kit";

describe("no film from words alone", () => {
  it("starts every shot of a reel from a still", () => {
    expect(new Set(planShots(REEL).map((s) => s.mode)))
      .toEqual(new Set(["image-to-video"]));
  });
  it("counts a still a shot beside the cover", () => {
    expect(pictureCount(REEL)).toBe(1 + REEL.beats.length);
  });
});
