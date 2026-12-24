// Overlays are refused (LEDGER 5bd): code draws no scribble, circle,
// arrow, burst, sparkle or tape over a slide. A design that needs such a
// mark gets it from a made picture.
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as api from "../src/index";
import { DRAWN_MARKS, assertNothingDrawn } from "../src/drawn";
import { renderSlide } from "../src/render";
import { input, tmp } from "./kit";

const asked = (layer: string) => ({ ...input(),
  overlay: [{ layer, anchor: "top-end" }] });

describe("no drawn mark is laid over a slide", () => {
  it("refuses each mark by name, before a page is opened", async () => {
    expect(DRAWN_MARKS.length).toBe(6);
    const out = path.join(tmp("no-overlay"), "x.png");
    for (const layer of DRAWN_MARKS) {
      expect(() => assertNothingDrawn(asked(layer))).toThrow(layer);
      await expect(renderSlide(asked(layer), out)).rejects
        .toThrow(/draws no object, figure or ornament/);
    }
  });

  it("lets a slide with no mark through", () => {
    expect(() => assertNothingDrawn(input())).not.toThrow();
  });

  it("offers no way to draw one", () => {
    expect(Object.keys(api).filter((k) => /overlaySlide|overlaySet|Svg$|LAYERS/i
      .test(k))).toEqual([]);
  });
});
