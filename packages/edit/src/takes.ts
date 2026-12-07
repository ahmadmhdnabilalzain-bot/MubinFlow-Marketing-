// Choosing among takes: several takes of one shot, side by side. The
// bench returns frames at the same moments of each take and the same
// measures for each; it does not choose. The agent chooses and says
// why, and `recordChoice` writes that into the timeline.
import path from "node:path";
import { contactSheet, measureSpan } from "./look";
import { probeSource } from "./probe";
import { measureShake } from "./fix";
import type { Measures } from "./stats";
import { timelineSchema, type Timeline } from "./timeline";

export type TakeRow = { id: string; file: string; seconds: number;
  measures: Measures; shake: number; loudnessLufs: number | null;
  /** The frames for this take in the sheet are row `row`. */
  row: number };

export type TakeTable = { sheet: string; times: number[];
  columns: number; rows: TakeRow[]; note: string };

/** Frames at `n` shared moments of every take, one take to a row of
 * one sheet, with the same measures for each. */
export async function compareTakes(takes: { id: string; file: string }[],
  outDir: string, n = 4): Promise<TakeTable> {
  const infos = await Promise.all(takes.map((t) => probeSource(t.file)));
  const shortest = Math.min(...infos.map((i) => i.seconds));
  const times = Array.from({ length: n }, (_, i) =>
    Number(((i + 0.5) * shortest / n).toFixed(3)));
  const rows: TakeRow[] = await Promise.all(takes.map(async (t, row) => ({
    id: t.id, file: t.file, row, seconds: (infos[row]!).seconds,
    measures: await measureSpan(t.file, 0, shortest),
    shake: await measureShake(t.file, 0, shortest),
    loudnessLufs: infos[row]!.loudness?.integrated ?? null })));
  const parts = await Promise.all(takes.map((t, i) => contactSheet(t.file,
    times, path.join(outDir, `take-${i}.png`), { cols: n, cell: 240 })));
  const sheet = path.join(outDir, "takes.png");
  const { ffmpeg } = await import("./ff");
  await ffmpeg([...parts.flatMap((p) => ["-i", p]), "-filter_complex",
    `${parts.map((_, i) => `[${i}:v]`).join("")}vstack=inputs=`
    + `${parts.length}`, "-frames:v", "1", sheet]);
  return { sheet, times, columns: n, rows,
    note: "one row for each take, in the order given; measures are on "
      + "a 0 to 1 scale; shake is a share of the frame width" };
}

/** Records the choice: the chosen take must be one of the takes. */
export function recordChoice(t: Timeline, d: { shot: string;
  takes: string[]; chosen: string; why: string }): Timeline {
  if (!d.takes.includes(d.chosen)) {
    throw new Error(`"${d.chosen}" is not one of the takes`);
  }
  const next = structuredClone(t);
  next.decisions = [...next.decisions, d];
  return timelineSchema.parse(next);
}
