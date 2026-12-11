import { describe, expect, it } from "vitest";
import { AR, EN } from "../src/copy";
import { FRAMES, frameSvg } from "../src/frames";
import { page } from "../src/page";

describe("frames", () => {
  it("are valid sized svg and differ from first to last", () => {
    const a = frameSvg(0), b = frameSvg(FRAMES - 1);
    expect(a).toMatch(/^<svg [^>]*width="1200"/);
    expect(a).not.toBe(b);
  });
  it("stay small: 48 frames under 160 KB together", () => {
    let n = 0;
    for (let i = 0; i < FRAMES; i++) n += frameSvg(i).length;
    expect(n).toBeLessThan(160_000);
  });
});

describe("pages", () => {
  it("share one structure in both languages", () => {
    const tags = (h: string) => h.match(/<(section|article|h1|h2)\b/g);
    expect(tags(page(AR))).toEqual(tags(page(EN)));
  });
  it("set direction and language, and use logical css only", () => {
    expect(page(AR)).toContain('lang="ar" dir="rtl"');
    expect(page(EN)).toContain('lang="en" dir="ltr"');
    expect(page(EN)).not.toMatch(/margin-left|padding-right|text-align:left/);
  });
  it("has one primary action above the fold", () => {
    const hero = page(EN).split('id="story"')[0]!;
    expect(hero.match(/class="cta"/g)).toHaveLength(1);
  });
  it("carries both note lists of equal length", () => {
    expect(AR.notes.length).toBe(EN.notes.length);
    expect(AR.craft.length).toBe(EN.craft.length);
  });
});
