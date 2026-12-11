// Build a wordmark end to end: outline, tighten, SVG, clean.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CACHE_DIR } from "./fonts";
import { dataOf, pathOf } from "./paper";
import { renderPng } from "./render";
import { SIZES, smallSizeCheck, type SizeReport } from "./small";
import { cleanSvg, wordmarkSvg } from "./svg";
import { outlineText } from "./text";

export type WordmarkResult = {
  svg: string; width: number; height: number; contextual: number;
  reports: SizeReport[];
};

/** Outline a run, move it to the origin, and return a clean SVG. */
export async function buildWordmark(fontId: string, text: string,
  ink = "#111111", paper?: string): Promise<WordmarkResult> {
  const o = await outlineText(fontId, text, 1000);
  const item = pathOf(o.d);
  const b = item.bounds;
  item.translate(item.bounds.topLeft.multiply(-1));
  const pad = b.height * 0.1;
  const svg = cleanSvg(wordmarkSvg({ d: dataOf(item), width: b.width,
    height: b.height, baseline: 0 }, ink, paper, pad));
  const reports = await smallSizeCheck(svg, SIZES);
  return { svg, width: b.width, height: b.height,
    contextual: o.contextual, reports };
}

/** Write the SVG and PNG renders into the git-ignored cache. */
export async function saveWordmark(name: string, r: WordmarkResult,
  paper = "#ffffff"): Promise<string> {
  const dir = join(CACHE_DIR, "out", name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.svg`), r.svg);
  for (const s of SIZES) {
    const png = await renderPng(r.svg, s, paper);
    writeFileSync(join(dir, `${name}-${s}.png`), png.png);
  }
  writeFileSync(join(dir, "small-size.json"),
    JSON.stringify(r.reports, null, 2));
  return dir;
}
