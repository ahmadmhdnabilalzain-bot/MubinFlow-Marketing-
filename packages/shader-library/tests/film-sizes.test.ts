// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { checkFrameOptions } from "../live/shader-frames";
import { SIZES } from "../live/looks-video";

describe("shader films", () => {
  const at = (width: number, height: number) => () =>
    checkFrameOptions({ width, height, fps: 30, seconds: 5 });
  it("refuses 4K frames", () => {
    expect(at(2160, 3840)).toThrow(/1080p or 720p/);
    expect(at(1080, 1920)).not.toThrow();
  });
  it("offers 720p and 1080p only", () => {
    expect(SIZES).toEqual([720, 1080]);
  });
});
