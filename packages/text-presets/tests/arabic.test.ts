import { describe, expect, it } from "vitest";
import {
  PRESET_IDS, makePlan, textPiece, toCss, unitStyle, stateAt,
} from "../src";

const AR = "ابدأ رحلتك معنا اليوم";
const MIXED = "عرض 20% على جميع العطور";

describe("Arabic and other joined scripts", () => {
  it.each(PRESET_IDS)("%s moves whole words, never letters", (id) => {
    const plan = makePlan(AR, id);
    expect(plan.mode).toBe("words");
    expect(plan.cursive).toBe(true);
    expect(plan.rtl).toBe(true);
    expect(plan.units.map((u) => u.text)).toEqual(AR.split(" "));
    expect(plan.units.every((u) => u.glyph === 0)).toBe(true);
  });

  it("cuts mixed Arabic and digits at the word as well", () => {
    const plan = makePlan(MIXED, "rise-in");
    expect(plan.units.map((u) => u.text)).toEqual(MIXED.split(" "));
  });

  it("still cuts Latin text by glyph and keeps an emoji whole", () => {
    const plan = makePlan("Hi \u{1F44B}", "rise-in");
    expect(plan.units.map((u) => u.text)).toEqual(["H", "i", "\u{1F44B}"]);
  });

  it("starts the first word at the right-hand end of the line", () => {
    const plan = makePlan(AR, "wipe-in");
    expect(plan.timings[0]!.start).toBeLessThan(plan.timings[3]!.start);
    expect(plan.sign).toBe(-1);
    const css = unitStyle(plan, 0);
    expect(css).toContain("--wl:100%");
    expect(css).toContain("--wr:0%");
  });

  it("sets no letter spacing on joined text, in CSS or in the clip", () => {
    const plan = makePlan(AR, "rise-in");
    expect(toCss(plan)).toContain(".tp{letter-spacing:0}");
    expect(toCss(makePlan("Dubai", "rise-in"))).not.toContain("letter-spacing");
    const piece = textPiece(AR, "rise-in");
    expect(piece.dir).toBe("rtl");
    expect(piece.css).toContain(".tp.rtl{letter-spacing:0");
    expect(piece.html).toContain('class="tp rtl"');
  });

  it("wraps each word in a no-break box with one span per unit", () => {
    const piece = textPiece(AR, "pop-in");
    expect(piece.html.match(/class="w"/g)).toHaveLength(4);
    expect(piece.html.match(/class="g"/g)).toHaveLength(4);
    expect(piece.anims).toHaveLength(4);
    expect(piece.html).toContain(`aria-label="${AR}"`);
  });

  it("does the same for a wave, whose frames differ unit to unit", () => {
    const plan = makePlan(AR, "wave-in");
    const ys = plan.frames.map((f) => f.from.y);
    expect(new Set(ys).size).toBeGreaterThan(1);
    expect(stateAt(plan, 1, plan.end + 1).y).toBe(0);
  });
});
