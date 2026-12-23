// A contact sheet for a person or a viewer model: 36 evenly spaced
// frames in a 6 by 6 grid with the time under each, and for every cut
// a strip of the two frames either side of it.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  findCuts, frameRate, MotionCheckError, readThumbs, steps,
} from "./motion-checks";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

export const SHEET_COLUMNS = 6;
export const SHEET_ROWS = 6;
export const SHEET_FRAMES = SHEET_COLUMNS * SHEET_ROWS;
/** One cell of the sheet and its label band, in pixels. */
export const CELL_W = 192;
export const CELL_H = 108;
export const LABEL_H = 20;
/** One cell of a join strip. */
export const STRIP_W = 240;
export const STRIP_H = 135;

export type SheetOptions = {
  /** A font file for the labels, when the system has no default. */
  fontFile?: string;
};

export type JoinStrip = {
  /** First frame of the shot after the cut. */
  frame: number;
  seconds: number;
  path: string;
};

export type ContactSheet = {
  sheet: string;
  /** Source frame numbers of the 36 cells, in reading order. */
  frames: number[];
  strips: JoinStrip[];
};

/** Frame numbers of `count` cells spread over `total` frames. */
export function evenFrames(total: number, count = SHEET_FRAMES): number[] {
  if (total < count) {
    throw new MotionCheckError(
      `${total} frames is fewer than the ${count} a sheet needs`);
  }
  return Array.from({ length: count },
    (_, j) => Math.round((j * (total - 1)) / (count - 1)));
}

function labelled(w: number, h: number, font?: string): string {
  const f = font ? `:fontfile=${font.replace(/[:\\]/g, "\\$&")}` : "";
  return `scale=${w}:${h},pad=${w}:${h + LABEL_H}:0:0:black,` +
    `drawtext=text='%{pts\\:hms}':x=(w-text_w)/2:y=${h + 3}` +
    `:fontsize=14:fontcolor=white${f}`;
}

function tiled(file: string, out: string, picks: number[], cell: string,
  cols: number, rows: number): void {
  const pick = picks.map((n) => `eq(n\\,${n})`).join("+");
  const tile = `tile=${cols}x${rows}:padding=2:margin=2:color=gray`;
  const args = ["-y", "-v", "error", "-i", file, "-fps_mode",
    "passthrough", "-vf", `select=${pick},${cell},${tile}`, "-frames:v",
    "1", out];
  execFileSync("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"],
    ...ffLimit("ffmpeg", args) });
}

export async function contactSheet(file: string, outDir: string,
  o: SheetOptions = {}): Promise<ContactSheet> {
  const fps = frameRate(file);
  const frames = await readThumbs(file);
  const picks = evenFrames(frames.length);
  mkdirSync(outDir, { recursive: true });
  const sheet = join(outDir, "sheet.png");
  tiled(file, sheet, picks, labelled(CELL_W, CELL_H, o.fontFile),
    SHEET_COLUMNS, SHEET_ROWS);
  const strips: JoinStrip[] = [];
  for (const cut of findCuts(steps(frames))) {
    if (cut < 2 || cut + 1 >= frames.length) continue;
    const path = join(outDir, `join-f${cut}.png`);
    tiled(file, path, [cut - 2, cut - 1, cut, cut + 1],
      labelled(STRIP_W, STRIP_H, o.fontFile), 4, 1);
    strips.push({ frame: cut, seconds: Math.round(cut / fps * 1000) / 1000,
      path });
  }
  return { sheet, frames: picks, strips };
}
