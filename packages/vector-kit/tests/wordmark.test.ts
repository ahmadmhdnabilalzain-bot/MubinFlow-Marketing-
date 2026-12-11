// Test cases from the parent brand's documented rules (LEDGER 4ej): the
// MubinFlow wordmark in ink on paper, no accent colour (not yet chosen).
// Output is kept in .cache/out, which git ignores.
import { existsSync } from "node:fs";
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
