import { describe, expect, it } from "vitest";
import { DEFAULT_OPTIONS, normaliseOptions } from "../src/index";

describe("embed options", () => {
  it("fills the gaps with the defaults", () => {
    expect(normaliseOptions()).toEqual(DEFAULT_OPTIONS);
    expect(normaliseOptions({ fps: 24 })).toEqual(
      { ...DEFAULT_OPTIONS, fps: 24 });
  });
  it("defaults to lazy load and a pixel-ratio cap of 1.5", () => {
    expect(DEFAULT_OPTIONS.lazyLoad).toBe(true);
    expect(DEFAULT_OPTIONS.dpi).toBe(1.5);
  });
  it("refuses a number out of range or of the wrong kind", () => {
    expect(() => normaliseOptions({ scale: 0.1 })).toThrow(/scale/);
    expect(() => normaliseOptions({ scale: 3 })).toThrow(/scale/);
    expect(() => normaliseOptions({ dpi: 0.5 })).toThrow(/dpi/);
    expect(() => normaliseOptions({ fps: 0 })).toThrow(/fps/);
    expect(() => normaliseOptions({ fps: 500 })).toThrow(/fps/);
    expect(() => normaliseOptions({ fps: NaN })).toThrow(/fps/);
    expect(() => normaliseOptions({ lazyLoad: "yes" as never }))
      .toThrow(/lazyLoad/);
  });
  it("accepts the edges", () => {
    expect(normaliseOptions({ scale: 0.25, dpi: 3, fps: 120 }))
      .toMatchObject({ scale: 0.25, dpi: 3, fps: 120 });
  });
});
