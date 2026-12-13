// Reads a printed form back as pixels: poppler's pdftoppm makes a
// grey bitmap, and the helpers measure ink in a box given in mm.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const hasPdftoppm = (): boolean =>
  spawnSync("pdftoppm", ["-v"]).status !== null;

export type Grey = { w: number; h: number; px: Uint8Array; dpi: number };

export function raster(pdf: Uint8Array, dpi = 200): Grey {
  const dir = mkdtempSync(join(tmpdir(), "forms-"));
  writeFileSync(join(dir, "a.pdf"), pdf);
  execFileSync("pdftoppm", ["-gray", "-r", String(dpi), "-singlefile",
    join(dir, "a.pdf"), join(dir, "a")]);
  const b = readFileSync(join(dir, "a.pgm"));
  const [, w, h] = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(
    b.subarray(0, 20).toString("latin1"))!.map(Number) as [0, number, number];
  return { w: w!, h: h!, px: b.subarray(b.length - w! * h!), dpi };
}

export function rasterPng(pdf: Uint8Array, dpi = 200): Buffer {
  const dir = mkdtempSync(join(tmpdir(), "forms-"));
  writeFileSync(join(dir, "a.pdf"), pdf);
  execFileSync("pdftoppm", ["-png", "-r", String(dpi), "-singlefile",
    join(dir, "a.pdf"), join(dir, "a")]);
  return readFileSync(join(dir, "a.png"));
}

const mm = (g: Grey, v: number): number => Math.round((v * g.dpi) / 25.4);
const dark = (g: Grey, x: number, y: number): boolean =>
  g.px[y * g.w + x]! < 140;

/** Columns and rows of ink inside a box of mm: [x0, x1, y0, y1]. */
export function inkIn(g: Grey, box: [number, number, number, number]) {
  const [x0, x1, y0, y1] = box.map((v) => mm(g, v)) as
    [number, number, number, number];
  const rows = new Array<number>(y1 - y0).fill(0);
  let minX = 1e9, maxX = -1;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (!dark(g, x, y)) continue;
      rows[y - y0]!++;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    }
  }
  const y = rows.indexOf(Math.max(...rows)) + y0;
  let run = 0, best = 0;
  for (let x = x0; x < x1; x++) {
    run = dark(g, x, y) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return { minX: minX / g.dpi * 25.4, maxX: maxX / g.dpi * 25.4,
    width: Math.max(0, maxX - minX + 1), longestRun: best,
    ink: rows.reduce((a, b) => a + b, 0) };
}
