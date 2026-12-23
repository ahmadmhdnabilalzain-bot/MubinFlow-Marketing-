// Keyboard and screen readers: the assistant pill is a real button, and
// the chart says its figures, not only its name.
import { describe, expect, it } from "vitest";
import { uiMotionPiece } from "../src";

describe("the pieces and assistive technology", () => {
  it("makes the assistant pill a native button", () => {
    const h = uiMotionPiece("assistant-pill", { lang: "ar" }).html;
    expect(h).toMatch(/^<button dir="(rtl|ltr)" lang="(ar|en)"/);
    expect(h).toContain('type="button"');
    expect(h).toMatch(/<\/button>$/);
    expect(h).not.toContain("tabindex");
  });
  it("names every bar's figure on the chart", () => {
    const h = uiMotionPiece("chart-bars",
      { values: [40, 65], names: ["Sat", "Sun"] }).html;
    expect(h).toMatch(/aria-label="Enquiries[^"]*: Sat 40, Sun 65"/i);
  });
});

describe("decoration beside other content", () => {
  it.each(["glow-card", "assistant-pill"] as const)(
    "%s stops by itself within five seconds", (id) => {
      const { css } = uiMotionPiece(id);
      const runs = [...css.matchAll(/animation:([^;}]+)/g)].map((m) =>
        /^\S+ ([\d.]+)s/.exec(m[1]!) && m[1]!).filter(Boolean) as string[];
      expect(runs.length).toBeGreaterThan(0);
      expect(css).not.toContain("infinite");
      for (const run of runs) {
        const s = /^\S+ ([\d.]+)s/.exec(run)![1];
        const n = / (\d+)(?= |$)/.exec(run)?.[1] ?? "1";
        expect(Number(s) * Number(n), run).toBeLessThanOrEqual(5);
      }
    });
});
