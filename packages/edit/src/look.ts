// Looking before cutting: the measures of a source, where its shots
// change, a contact sheet at chosen times, loudness, and the exposure
// and colour balance of each shot. Speech is refused (see refuse.ts).
import fs from "node:fs";
import path from "node:path";
import { ffmpeg, rgbFrames } from "./ff";
import { probeSource, type SourceInfo } from "./probe";
import { detectShots, type Shot, type ShotScan } from "./shots";
import { measure, type Measures } from "./stats";

export type ShotLook = Shot & { measures: Measures };

export type Look = { file: string; info: SourceInfo;
  scan: ShotScan | null; shots: ShotLook[]; sheet: string | null };

const clampT = (t: number, len: number) => Math.min(Math.max(0, t),
  Math.max(0, len - 0.05));

/** A contact sheet (one PNG) of frames at `times`, in a grid. */
export async function contactSheet(file: string, times: number[],
  out: string, o: { cell?: number; cols?: number } = {}): Promise<string> {
  const cell = o.cell ?? 320;
  const cols = Math.min(o.cols ?? 4, times.length);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const h = cellHeight(cell);
  const parts = times.map((_, i) => `[${i}:v]scale=${cell}:${h}:force_`
    + `original_aspect_ratio=decrease,pad=${cell}:${h}:(ow-iw)/2:`
    + `(oh-ih)/2,setsar=1[s${i}]`);
  const ins = times.flatMap((t) => ["-ss", t.toFixed(3), "-i", file]);
  const tiled = times.length === 1 ? "[s0]null[o]"
    : `${times.map((_, i) => `[s${i}]`).join("")}xstack=inputs=`
      + `${times.length}:layout=${layout(times.length, cols, cell)}:`
      + "fill=black[o]";
  const g = `${parts.join(";")};${tiled}`;
  await ffmpeg([...ins, "-filter_complex", g, "-map", "[o]",
    "-frames:v", "1", out]);
  return out;
}

/** Cells are 16:9; a frame of another shape sits inside with bars. */
const cellHeight = (cell: number) => Math.round(cell * 9 / 16 / 2) * 2;

/** The xstack layout for n cells of `cell` wide, `cols` to a row. */
function layout(n: number, cols: number, cell: number): string {
  const h = cellHeight(cell);
  return Array.from({ length: n }, (_, i) =>
    `${(i % cols) * cell}_${Math.floor(i / cols) * h}`).join("|");
}

/** Measures of one shot, from frames spread across it. */
export async function measureSpan(file: string, start: number, end: number,
  samples = 6): Promise<Measures> {
  const len = Math.max(0.1, end - start);
  const raw = await rgbFrames(file, { w: 320, h: 180, ss: start,
    t: len, rate: Math.max(1, samples / len) });
  return measure({ ...raw, data: raw.data.slice(0, Math.max(samples, 1)) });
}

/** Everything the bench can say of a source before a cut is made. */
export async function lookAt(file: string, o: { sheetTo?: string;
  times?: number[]; scan?: boolean } = {}): Promise<Look> {
  const info = await probeSource(file);
  if (!info.video) return { file, info, scan: null, shots: [], sheet: null };
  const scan = o.scan === false ? null
    : await detectShots(file, info.seconds);
  const spans = scan?.shots ?? [{ start: 0, end: info.seconds,
    startFrame: 0, endFrame: info.video.frames }];
  const shots = await Promise.all(spans.map(async (s) => ({ ...s,
    measures: await measureSpan(file, s.start, s.end) })));
  const times = (o.times ?? defaultTimes(info.seconds, shots))
    .map((t) => clampT(t, info.seconds));
  const sheet = o.sheetTo && times.length
    ? await contactSheet(file, times, o.sheetTo) : null;
  return { file, info, scan, shots, sheet };
}

/** Without times asked for: the middle of each shot, up to 12. */
function defaultTimes(seconds: number, shots: ShotLook[]): number[] {
  const mids = shots.map((s) => (s.start + s.end) / 2);
  return (mids.length > 12 ? Array.from({ length: 12 }, (_, i) =>
    (i + 0.5) * seconds / 12) : mids);
}
