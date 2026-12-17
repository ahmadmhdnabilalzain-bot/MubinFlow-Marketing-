// The drawn alphabet: every stroke is wound the same way (so crossing
// strokes fill as one piece), unknown letters are refused by name, and
// a drawn option goes through the whole kit and passes every check.
import { describe, expect, it } from "vitest";
import { flatten, parsePath } from "../src/geometry";
import { buildKit } from "../src/kit";
import { drawWord, drawnOptions, type Style } from "../src/letterforms";
import { LOWER, UPPER } from "../src/letterforms-data";
import { coverage } from "../src/raster";
import { sidra } from "./brands";

const area = (pts: [number, number][]): number => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
const style = (o: Partial<Style> = {}): Style => ({ letters: "upper",
  weight: "regular", caps: "round", tracking: 0, ...o });
const signs = (d: string) => flatten(parsePath(d), 24)
  .map((p) => Math.sign(area(p.pts)));

describe("drawn letterforms", () => {
  it("winds every stroke of every letter the same way", () => {
    for (const caps of ["round", "butt"] as const) {
      for (const [set, letters] of [[UPPER, "upper"], [LOWER, "lower"]] as
        const) {
        for (const ch of Object.keys(set)) {
          const s = signs(drawWord(ch, style({ letters, caps }), "x").d);
          expect(new Set(s).size, `${ch} ${caps}`).toBe(1);
        }
      }
    }
  });

  it("fills where strokes cross, with no hole at the joint", () => {
    // The T: the stem meets the bar at (30, 0); sample the joint.
    const w = drawWord("T", style({ weight: "bold" }), "x");
    const cmds = parsePath(w.d), vw = 100, vh = 120;
    const shifted = cmds.map((c) => c.t === "Z" ? c :
      c.t === "M" || c.t === "L" ? { ...c, x: c.x + 10, y: c.y + 10 } :
      c.t === "Q" ? { ...c, x1: c.x1 + 10, y1: c.y1 + 10, x: c.x + 10,
        y: c.y + 10 } : { ...c, x1: c.x1 + 10, y1: c.y1 + 10,
        x2: c.x2 + 10, y2: c.y2 + 10, x: c.x + 10, y: c.y + 10 });
    const cov = coverage(shifted, vw, vh, vw, vh);
    // stem at x = 7.5 + 30 (+10), bar at y = 7.5 (+10)
    for (const [x, y] of [[47, 17], [47, 18], [47, 30], [47, 60]]) {
      expect(cov[y! * vw + x!]).toBeGreaterThan(0.99);
    }
  });

  it("refuses a letter it has not drawn, naming it", () => {
    expect(() => drawWord("Café", style(), "x")).toThrow(/"é"/);
    expect(() => drawWord("a1", style(), "x")).toThrow(/"1"/);
  });

  it("gives six distinct options, each a usable drawn line", () => {
    const o = drawnOptions("Sidra", "green");
    expect(o).toHaveLength(6);
    expect(new Set(o.map((x) => x.line.d)).size).toBe(6);
    for (const x of o) {
      expect(x.line.baseline).toBeGreaterThan(x.line.capTop);
      expect(x.line.label).toBe("Sidra");
    }
  });

  it("goes through the whole kit: every check passes", () => {
    const opt = drawnOptions("Sidra", "green")[3]!;
    const id = { ...sidra, wordmark: { ...sidra.wordmark,
      latin: opt.line } };
    const kit = buildKit(id);
    expect(kit.checks.filter((c) => !c.ok)).toEqual([]);
    expect(kit.files.some((f) => f.path.endsWith(".svg"))).toBe(true);
  }, 120_000);
});

describe("the Arabic check on words with letters that do not join on", () => {
  // ر ز و د ذ ا shape to glyphs that name no character; these words
  // were refused as "first letter not at the right-hand end".
  for (const word of ["زعفران", "بستان", "وردة", "دار", "ذهب"]) {
    it(`accepts ${word}`, async () => {
      const { arabicCheck } = await import("../src/checks");
      const { layout } = await import("../src/lockups");
      const { lockupSvg } = await import("../src/svg");
      const id = { ...sidra, wordmark: { ...sidra.wordmark, arabic: {
        text: word, font: "noto-sans-arabic-bold", colour: "green" } } };
      const lk = layout(id, "arabic");
      const c = arabicCheck(id, lk, lockupSvg(id, lk, "colour"));
      expect(c.detail.join(), word).not.toMatch(/first letter/);
      expect(c.ok, c.detail.join()).toBe(true);
    });
  }
  it("still refuses a mirrored line", async () => {
    const { arabicCheck } = await import("../src/checks");
    const { layout } = await import("../src/lockups");
    const lk = layout(sidra, "arabic");
    const c = arabicCheck(sidra, lk, '<svg transform="scale(-1,1)"></svg>');
    expect(c.ok).toBe(false);
  });
});
