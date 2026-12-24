// What a client may be offered (5ad, 4sf, 4tn): no effect that draws a
// thing a visitor would name, and card effects only with pictures. A
// card with no picture yet shows flat colour, never a drawn scene.
import { describe, expect, it } from "vitest";
import { marketingEffectRefusal, MARKETING_CARD_EFFECTS,
  MARKETING_OFFERED_EFFECTS, MARKETING_OFFERED_PRESETS }
  from "../src/offered";
import { chromiumPath, renderFrame } from "../src/render";

const DRAWN = ["orb", "blob", "glass", "sculpt", "star", "glow"] as const;
const CARDS = ["gallery", "chroma", "tunnel", "film", "tilt", "marquee",
  "wobble", "carousel", "helix"] as const;
const INK = ["#10151c", "#232b36", "#f7c948", "#aeb7c4", "#f4f6f8"];

describe("what is offered", () => {
  it.each(DRAWN)("refuses %s with a plain reason", (n) => {
    expect(MARKETING_OFFERED_EFFECTS).not.toContain(n);
    expect(marketingEffectRefusal(n, "a.jpg"))
      .toMatch(/objects are never drawn in code/);
  });
  it("refuses the demo card face", () => {
    expect(marketingEffectRefusal("plate")).toMatch(/drawn in code/);
  });
  it.each(CARDS)("takes %s only with pictures", (n) => {
    expect(MARKETING_CARD_EFFECTS).toContain(n);
    expect(marketingEffectRefusal(n)).toMatch(/picture atlas/);
    expect(marketingEffectRefusal(n, "a.jpg")).toBeNull();
  });
  it("refuses every background drawn by code, pictures or not", () => {
    for (const n of ["grain", "mesh", "noise", "beams"] as const) {
      expect(marketingEffectRefusal(n, "a.jpg")).toMatch(/drawn in code/);
      expect(MARKETING_OFFERED_PRESETS).not.toContain(n);
    }
    expect(MARKETING_OFFERED_PRESETS).toEqual(MARKETING_OFFERED_EFFECTS);
  });
});

/** Share of pixels in the middle of the frame that sit on a hard edge. */
function edges(rgba: number[], w: number, h: number): number {
  let hard = 0, all = 0;
  for (let y = h * 0.35 | 0; y < h * 0.65; y++) {
    for (let x = w * 0.43 | 0; x < w * 0.57; x++) {
      const i = (y * w + x) * 4;
      const d = Math.abs(rgba[i]! - rgba[i + 4]!)
        + Math.abs(rgba[i + 1]! - rgba[i + 5]!);
      if (d > 30) hard++;
      all++;
    }
  }
  return hard / all;
}

describe.skipIf(!chromiumPath())("a card with no picture yet", () => {
  it.each(["carousel", "film"] as const)("is flat in %s", async (n) => {
    for (const t of [0, 3.1, 6.2, 9.3]) {
      const f = await renderFrame(n, INK, { w: 320, h: 200 }, t);
      if (!f) return;
      expect(edges(f.rgba, 320, 200), `t=${t}`).toBeLessThan(0.01);
    }
  }, 120000);
});
