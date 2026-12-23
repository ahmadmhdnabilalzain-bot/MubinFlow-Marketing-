import { describe, expect, it } from "vitest";
import {
  PRESET_IDS, REST, makePlan, preset, stateAt, textPiece, toAnims, toCss,
  unitStyle,
} from "../src";

// An "out" leaves the line; with less motion nothing leaves, so the
// headline stays on screen, as the catalogue says.
describe("reduced motion shows the headline", () => {
  it.each(PRESET_IDS)("%s shows the whole line at every moment", (id) => {
    const plan = makePlan("Dubai", id, { reducedMotion: true });
    for (const t of [-5, 0, 0.3, 99]) {
      plan.units.forEach((_, i) => {
        expect(stateAt(plan, i, t)).toEqual(REST);
      });
    }
    for (const a of toAnims(plan, 100)) {
      expect(a.from).toEqual(a.to);
      expect(a.to.opacity ?? 1).toBe(1);
    }
  });

  it("leaves a finished line for an in and an out alike", () => {
    for (const id of ["rise-in", "rise-out"]) {
      const plan = makePlan("Dubai", id, { reducedMotion: true });
      expect(stateAt(plan, 0, 0)).toEqual(REST);
    }
  });

  it("draws a clip piece with no travel from the first frame", () => {
    const plan = makePlan("Dubai", "spin-in", { reducedMotion: true });
    for (const a of toAnims(plan, 100)) {
      expect(a.from).toEqual(a.to);
      expect(a.dur).toBeLessThan(0.01);
    }
  });

  it("ships a media query that stops the animation in page CSS", () => {
    for (const id of PRESET_IDS) {
      const css = toCss(makePlan("Dubai", id));
      expect(css).toContain("@media (prefers-reduced-motion:reduce)");
      expect(css).toContain("animation:none");
    }
    expect(toCss(makePlan("Dubai", "fade-in")))
      .toContain("animation:none;opacity:1");
    expect(toCss(makePlan("Dubai", "fade-out")))
      .toContain("animation:none;opacity:1");
  });
});

describe("what a plan becomes", () => {
  it("is one animation per unit, in pixels at the line size", () => {
    const plan = makePlan("Dubai", "rise-in");
    const a = toAnims(plan, 100);
    expect(a).toHaveLength(5);
    expect(a[0]!.sel).toBe("#g0");
    expect(a[0]!.from.y).toBeCloseTo(60, 6);
    expect(a[0]!.ease).toBe(preset("rise-in").ease);
    expect(a[4]!.start).toBeGreaterThan(a[0]!.start);
  });

  it("is page CSS with one rule per preset and a delay per unit", () => {
    const plan = makePlan("Dubai", "blur-out");
    const css = toCss(plan);
    expect(css).toContain("@keyframes tp-blur-out");
    expect(css).toContain("var(--d,0s)");
    expect(unitStyle(plan, 3)).toContain("--d:0.15s");
  });

  it("is a piece whose length covers the plan and a hold", () => {
    const piece = textPiece("Dubai Marina", "rise-in", { hold: 2 });
    const plan = makePlan("Dubai Marina", "rise-in", { start: 0.25 });
    expect(piece.duration).toBeCloseTo(plan.end + 2, 1);
    expect(piece.anims).toHaveLength(11);
    expect(textPiece("Dubai", "rise-out").anims[0]!.start).toBeGreaterThan(0.8);
  });

  it("escapes the text it sets", () => {
    const piece = textPiece('A&B <b> "x"', "fade-in");
    expect(piece.html).not.toContain("<b>");
    expect(piece.html).toContain("&amp;");
  });
});
