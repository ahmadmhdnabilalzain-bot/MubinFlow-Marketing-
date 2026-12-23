// Dead-air removal: find the pauses with FFmpeg's silencedetect, keep
// the speech with a margin either side, optionally drop the words the
// caller names as fillers, and join what is kept. Nothing here guesses
// which words are fillers: the caller gives their indices.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ffmpeg, ff } from "./ff";
import { probeSource } from "./probe";

export type Span = { start: number; end: number };
export type Margins = { before: number; after: number };
export type DeadAirOptions = {
  noiseDb?: number; minSeconds?: number; margins?: Partial<Margins>;
  /** Word timings from a transcript, in order. */
  words?: Span[];
  /** Indices into `words` that the caller says are fillers. */
  fillerIndices?: number[];
};
export type MapEntry = { sourceStart: number; sourceEnd: number;
  outputStart: number };
export type DeadAirResult = {
  output: string; silences: Span[]; kept: Span[]; timeMap: MapEntry[];
  /** Measured length of the output file. */
  measuredSeconds: number;
  /** The sum of the kept ranges. */
  keptSeconds: number;
  checks: { durationWithinOneFrame: boolean; frameSeconds: number };
};

const DEFAULTS = { noiseDb: -35, minSeconds: 0.6, before: 0.15,
  after: 0.2 };

/** The pauses in a file's sound: `silence_start`/`silence_end` pairs;
 * a pause still open at the end runs to `duration`. */
export async function detectSilences(file: string, noiseDb: number,
  minSeconds: number, duration: number): Promise<Span[]> {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", `silencedetect=noise=${noiseDb}dB:d=${minSeconds}`,
    "-f", "null", "-"]);
  const found: Span[] = [];
  let open: number | null = null;
  for (const m of r.err.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
    const t = Math.max(0, Number(m[2]));
    if (m[1] === "start") open = t;
    else if (open !== null) { found.push({ start: open, end: t });
      open = null; }
  }
  if (open !== null) found.push({ start: open, end: duration });
  return found;
}

function merge(spans: Span[]): Span[] {
  const out: Span[] = [];
  for (const s of [...spans].sort((a, b) => a.start - b.start)) {
    const last = out[out.length - 1];
    if (last && s.start <= last.end) last.end = Math.max(last.end, s.end);
    else out.push({ ...s });
  }
  return out;
}

function subtract(spans: Span[], drops: Span[]): Span[] {
  let out = spans;
  for (const d of drops) {
    out = out.flatMap((r) => (d.end <= r.start || d.start >= r.end
      ? [r]
      : [...(d.start > r.start ? [{ start: r.start, end: d.start }] : []),
        ...(d.end < r.end ? [{ start: d.end, end: r.end }] : [])]));
  }
  return out;
}

/** The ranges of speech to keep: everything between the pauses, each
 * widened by the margins, joined where they touch, less `drop`. */
export function keepRanges(silences: Span[], duration: number,
  margins: Margins, drop: Span[] = []): Span[] {
  const speech: Span[] = [];
  let at = 0;
  for (const s of [...silences].sort((a, b) => a.start - b.start)) {
    if (s.start > at) speech.push({ start: at, end: s.start });
    at = Math.max(at, s.end);
  }
  if (at < duration) speech.push({ start: at, end: duration });
  const padded = speech.map((r) => ({
    start: Math.max(0, r.start - margins.before),
    end: Math.min(duration, r.end + margins.after) }));
  return subtract(merge(padded), drop);
}

function fillerSpans(words: Span[] = [], indices: number[] = []): Span[] {
  return indices.map((i) => {
    const w = words[i];
    if (!w) throw new Error(`filler index ${i} is not a word `
      + `(there are ${words.length})`);
    return w;
  });
}

/** Source-to-output time map of the kept ranges, in order. */
export function timeMapOf(kept: Span[]): MapEntry[] {
  let at = 0;
  return kept.map((r) => {
    const e = { sourceStart: r.start, sourceEnd: r.end, outputStart: at };
    at += r.end - r.start;
    return e;
  });
}

/** Ranges on the frame grid, so each kept piece is whole frames. */
function onFrames(kept: Span[], fps: number): Span[] {
  return merge(kept.map((r) => ({ start: Math.round(r.start * fps) / fps,
    end: Math.round(r.end * fps) / fps })).filter((r) => r.end > r.start));
}

function filterScript(kept: Span[], fps: number): string {
  const half = 0.5 / fps;
  const parts = kept.flatMap((r, i) => [
    `[0:v]trim=start=${r.start - half}:end=${r.end - half},`
    + `setpts=PTS-STARTPTS[v${i}]`,
    `[0:a]atrim=start=${r.start}:end=${r.end},asetpts=PTS-STARTPTS[a${i}]`]);
  const ins = kept.map((_, i) => `[v${i}][a${i}]`).join("");
  parts.push(`${ins}concat=n=${kept.length}:v=1:a=1[joined][a]`,
    `[joined]${END_709}[v]`);
  return parts.join(";\n");
}

/** Cuts the pauses (and the named fillers) out of a file, joining
 * what is left, picture and sound together. Throws with the reason if
 * the file has no picture or no sound, nothing is left, or the
 * measured length is not the kept length to within one frame. */
export async function removeDeadAir(input: string, output: string,
  o: DeadAirOptions = {}): Promise<DeadAirResult> {
  const info = await probeSource(input);
  if (!info.video || !info.audio) {
    throw new Error("dead-air removal needs picture and sound together; "
      + `${input} has ${info.video ? "no sound" : "no picture"}`);
  }
  const fps = info.video.fps;
  const noiseDb = o.noiseDb ?? DEFAULTS.noiseDb;
  const silences = await detectSilences(input, noiseDb,
    o.minSeconds ?? DEFAULTS.minSeconds, info.seconds);
  const margins = { before: o.margins?.before ?? DEFAULTS.before,
    after: o.margins?.after ?? DEFAULTS.after };
  const drop = fillerSpans(o.words, o.fillerIndices);
  const kept = onFrames(keepRanges(silences, info.seconds, margins, drop),
    fps);
  if (!kept.length) throw new Error("nothing is left after removing "
    + `silence below ${noiseDb} dB; lower the threshold or the length`);
  await render(input, output, kept, fps);
  return measured(output, silences, kept, fps);
}

async function render(input: string, output: string, kept: Span[],
  fps: number) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dead-air-"));
  try {
    const script = path.join(dir, "graph.txt");
    fs.writeFileSync(script, filterScript(kept, fps));
    await ffmpeg(["-i", input, "-filter_complex_script", script,
      "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium",
      "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(fps), "-c:a", "aac",
      "-b:a", "192k", "-movflags", "+faststart", output]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

async function measured(output: string, silences: Span[], kept: Span[],
  fps: number): Promise<DeadAirResult> {
  const out = await probeSource(output);
  const keptSeconds = kept.reduce((a, r) => a + r.end - r.start, 0);
  const frameSeconds = 1 / fps;
  const ok = Math.abs(out.seconds - keptSeconds) <= frameSeconds;
  if (!ok) throw new Error(`the output is ${out.seconds.toFixed(3)} s but `
    + `the kept ranges add up to ${keptSeconds.toFixed(3)} s `
    + `(more than one frame, ${frameSeconds.toFixed(3)} s, apart)`);
  return { output, silences, kept, timeMap: timeMapOf(kept),
    measuredSeconds: out.seconds, keptSeconds,
    checks: { durationWithinOneFrame: ok, frameSeconds } };
}
