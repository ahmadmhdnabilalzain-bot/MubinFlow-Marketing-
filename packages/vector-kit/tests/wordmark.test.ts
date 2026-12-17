// Test cases from the parent brand's documented rules (LEDGER 4ej): the
// MubinFlow wordmark in ink on paper, no accent colour (not yet chosen).
// Output is kept in .cache/out, which git ignores.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SIZES, smallSizeCheck } from "../src/small";
import { buildWordmark, saveWordmark } from "../src/wordmark";

const INK = "#111111", PAPER = "#ffffff";

describe("Latin wordmark", () => {
  it("builds a clean SVG and renders at every set size", async () => {
    const r = await buildWordmark("noto-sans-bold", "MubinFlow", INK);
    expect(r.svg).toContain("viewBox");
    expect(r.svg).toMatch(/#111(111)?"/);
    expect(r.svg).not.toContain("<!--");
    expect(r.reports.map((x) => x.size)).toEqual([...SIZES]);
    const big = r.reports[r.reports.length - 1]!;
    expect(big.flags).toEqual([]);
    expect(big.marks).toBeGreaterThanOrEqual(9);
    const dir = await saveWordmark("mubinflow-latin", r, PAPER);
    expect(existsSync(join(dir, "mubinflow-latin-80.png"))).toBe(true);
  });
});

describe("Arabic wordmark", () => {
  it("uses joined forms and keeps its dots at 80 px", async () => {
    const r = await buildWordmark("noto-kufi-arabic-bold", "مبين فلو", INK);
    expect(r.contextual).toBeGreaterThan(0);
    const big = r.reports[r.reports.length - 1]!;
    expect(big.flags).toEqual([]);
    const dir = await saveWordmark("mubinflow-arabic", r, PAPER);
    expect(existsSync(join(dir, "small-size.json"))).toBe(true);
  });

  it("flags a hairline mark that is lost at 16 px", async () => {
    const hair = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      '400 100"><path d="M10 50H390" stroke="#111" stroke-width="1.5"/>' +
      '<circle cx="200" cy="50" r="2"/></svg>';
    const reports = await smallSizeCheck(hair, SIZES);
    expect(reports.find((x) => x.size === 16)!.flags)
      .toContain("stem-too-thin");
    expect(reports.find((x) => x.size === 80)!.flags).toEqual([]);
  });

  it("flags two dots that fuse at small sizes", async () => {
    const dots = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      '100 100"><circle cx="45" cy="50" r="5"/><circle cx="56" cy="50" ' +
      'r="5"/></svg>';
    const reports = await smallSizeCheck(dots, SIZES);
    expect(reports.find((x) => x.size === 16)!.flags)
      .toContain("marks-fused");
    const at80 = reports.find((x) => x.size === 80)!.flags;
    expect(at80).not.toContain("marks-fused");
    expect(at80).toContain("gap-too-thin");
  });
});

// The wordmark the app ships (LEDGER 4ej): the parent brand's ink on
// paper, one fill each, and no accent colour (the owner has not chosen
// one). The same two files are the client's hand-over brand files.
const BRAND = join(import.meta.dirname, "../../../site-v2/public/brand");
const HAND = join(import.meta.dirname,
  "../../../docs/briefs/site-v3-client/brand");
const APP_INK = "#10151c", APP_PAPER = "#f4f6f8";

/** Every colour an SVG text names, lower case. */
export const coloursOf = (svg: string): string[] =>
  [...new Set((svg.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g)
    ?? []).map((c) => c.toLowerCase()))];

describe("the app's wordmark is ink or paper only (4ej)", () => {
  const wm = (dir: string, v: string) =>
    readFileSync(join(dir, `mubinflow-wordmark-${v}.svg`), "utf8");
  it("holds one fill each: ink for paper pages, paper for ink pages",
    () => {
      for (const dir of [BRAND, HAND]) {
        expect(coloursOf(wm(dir, "ink")), dir).toEqual([APP_INK]);
        expect(coloursOf(wm(dir, "paper")), dir).toEqual([APP_PAPER]);
        for (const v of ["ink", "paper"]) {
          expect(wm(dir, v)).toContain('aria-label="MubinFlow"');
        }
      }
    });
  it("keeps the app's files the same as the hand-over's", () => {
    for (const v of ["ink", "paper"]) {
      expect(wm(BRAND, v)).toBe(wm(HAND, v));
    }
  });
  it("keeps the favicon and arrow to ink and paper", () => {
    for (const f of ["favicon.svg", "arrow.svg"]) {
      const cols = coloursOf(readFileSync(join(BRAND, f), "utf8"));
      for (const c of cols) {
        expect([APP_INK, APP_PAPER], f).toContain(c);
      }
    }
  });
  it("flags an accent colour and a second fill when one is added", () => {
    const ink = '<svg><path fill="#10151c" d="M0 0h1"/></svg>';
    const accent = ink.replace("</svg>",
      '<path d="M0 0h1" fill="#ff5a1f"/></svg>');
    expect(coloursOf(accent)).toEqual([APP_INK, "#ff5a1f"]);
    expect(coloursOf(ink.replace("#10151c", "rgb(1,2,3)")))
      .toContain("rgb(1,2,3)");
  });
  it("builds a new wordmark in the same ink and no other colour",
    async () => {
      const r = await buildWordmark("noto-sans-bold", "MubinFlow",
        APP_INK);
      expect(coloursOf(r.svg)).toEqual([APP_INK]);
    });
});
