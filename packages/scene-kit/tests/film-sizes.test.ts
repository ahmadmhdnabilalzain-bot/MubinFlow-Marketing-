// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { validatePlace } from "../src/terrain/place-spec";

describe("a terrain flight film", () => {
  it("refuses a 4K film", () => {
    const at = (width: number, height: number) => () => validatePlace({
      bbox: { west: 55.1, south: 25.0, east: 55.2, north: 25.1 },
      width, height } as never);
    expect(at(1280, 720)).not.toThrow();
    expect(at(3840, 2160)).toThrow(/1080p or 720p/);
  });
});
