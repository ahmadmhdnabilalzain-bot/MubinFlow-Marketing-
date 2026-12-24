// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from 'vitest';
import { checkSpec, DEFAULT_LIMITS } from "../src/scenes/limits";

describe("a studio scene", () => {
  it("refuses a 4K film before it is captured", () => {
    const at = (w: number, h: number) => checkSpec(
      { w, h, duration: 2 } as never, 30, DEFAULT_LIMITS);
    expect(at(1080, 1920)).toEqual([]);
    expect(at(2160, 3840).map((r) => r.message).join())
      .toMatch(/1080p or 720p/);
  });
});
