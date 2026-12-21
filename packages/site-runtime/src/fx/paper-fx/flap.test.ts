import { describe, expect, it } from "vitest";
import {
  DEFAULT_FLAP, flapColour, flapCss, hslOf, isBeige,
} from "./flap";

describe("the back of a peeling sticker", () => {
  it("reads beige and cream as beige, and greys and brand colours not", () => {
    for (const c of ["#d9d4c7", "#f4f1e8", "#c9c3b2", "#f5f2eb"]) {
      expect(isBeige(c), c).toBe(true);
    }
    for (const c of ["#e4e7eb", "#ffffff", "#1f2937", "#0b6e4f", "#b3261e",
      "#808080"]) {
      expect(isBeige(c), c).toBe(false);
    }
  });

  it("falls back to the default for beige or a bad colour", () => {
    expect(flapColour("#f4f1e8")).toBe(DEFAULT_FLAP);
    expect(flapColour("red")).toBe(DEFAULT_FLAP);
    expect(flapColour(undefined)).toBe(DEFAULT_FLAP);
    expect(flapColour("#0b6e4f")).toBe("#0b6e4f");
    expect(isBeige(DEFAULT_FLAP)).toBe(false);
  });

  it("makes css from the one colour and none of the old beige", () => {
    const css = flapCss("#0b6e4f");
    expect(css).toContain("#0b6e4f");
    for (const old of ["#d9d4c7", "#f4f1e8", "#c9c3b2"]) {
      expect(css).not.toContain(old);
    }
  });

  it("computes hue, saturation and lightness", () => {
    const h = hslOf("#ff0000");
    expect(h.h).toBe(0);
    expect(h.s).toBe(1);
    expect(h.l).toBe(0.5);
    expect(hslOf("#808080").s).toBe(0);
  });
});
