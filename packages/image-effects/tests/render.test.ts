import { describe, expect, it } from "vitest";
import {
  MARKETING_LOOKS, 
  marketingRender, marketingSampleScene, type MarketingOverrides,
} from "../src";

const small = marketingSampleScene(120, 156);
const big = marketingSampleScene(480, 624);
const BIG = new Set(["amber-oil", "cross-stitch", "glass-block-default-look"]);

/** Settings a control needs before it can be seen (a text to set, an
 * inks choice, the animation on): the control is live, only gated. */
const GATES: Record<string, MarketingOverrides> = {
  cellSize: { texts: { text: "AB" } },
  speed: { choices: { animate: "on" } },
  amount: { choices: { animate: "on" } },
  motionIntensity: { choices: { animate: "on" } },
  driftSpeed: { choices: { animate: "on" } },
  loopDuration: { choices: { animate: "on" } },
  drift: { choices: { animate: "on" } },
  spanJitter: { nums: { maximumSpan: 40 } },
  groutTone: { nums: { groutWidth: 0.06 } },
  starFlares: { colours: { foreground: "#ffffff" } },
  blockSize: { nums: { inkStrength: 1 } },
  blockGap: { nums: { inkStrength: 1, blockSize: 8 } },
  streakVariation: { nums: { blurReach: 50 } },
  sparkleAmount: { nums: { sparkle: 1 } },
  sparkleSize: { nums: { sparkle: 1, sparkleAmount: 1 } },
  glyphsOnTiles: { nums: { cellTiles: 0.6 } },
  shadowInkLevel: { choices: { inks: "2" } },
  misregister: { choices: { inks: "2" } },
};

const diff = (a: Float32Array, b: Float32Array): number => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
  return s / a.length;
};




describe("a control moves its page", () => {
  it("columns changes the glyph grid and so the text export", () => {
    const few = marketingRender("arena-glyph", big,
      { nums: { columns: 40 } }, 1);
    const many = marketingRender("arena-glyph", big,
      { nums: { columns: 160 } }, 1);
    const w = (t: string) => Math.max(...t.split("\n").map((x) => x.length));
    expect(w(many.txt ?? "")).toBeGreaterThan(w(few.txt ?? ""));
    expect(w(few.txt ?? "")).toBeLessThanOrEqual(40);
  });
});
