// Measured motion checks on a rendered file: pops, dead stops and
// stepping, each with times and frame numbers and a verdict. The pop
// scan is the studio's own (`findJumps`); this file adds the other
// two and the shared frame reader. Idea source: see the motion-design
// pack's sources.md (S-cinetic).
import { execFileSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve as resolvePath } from "node:path";
import { distance, findJumps } from "../../studio/src/scenes/jumps";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

/** Thumbnail size the checks read, grey. */
export const THUMB_W = 96;
export const THUMB_H = 54;
/** Fewer frames than this cannot be judged for motion. */
export const MIN_FRAMES = 12;
/** A step between frames above this is movement (0 to 1 of range). */
export const MOVE_MIN = 0.004;
/** A step at or under this is a repeated frame. */
export const STILL_MAX = 0.001;
/** Still frames inside a move up to this many stay one move. */
export const GAP_MAX = 4;
/** Dead stop: the last step is at least this much of full scale... */
export const DEAD_MIN_STEP = 0.008;
/** ...and at least this share of the move's fastest step. */
export const DEAD_PEAK_SHARE = 0.5;
/** Stepping: share of repeated frames inside a move that fails it. */
export const STEP_REPEAT_SHARE = 0.15;
/** A move shorter than this many frames is not judged for stepping. */
export const STEP_MIN_FRAMES = 6;
/** A cut: a step at least this big and this many times its sides. */
export const CUT_MIN_STEP = 0.1;
export const CUT_SIDE_FACTOR = 4;

export type Verdict = "pass" | "fail" | "held for machine check";

export type Finding = {
  frame: number;
  seconds: number;
  /** Last frame of the span, for a finding that covers a run. */
  endFrame?: number;
  detail: string;
};

export type Measure = {
  verdict: Verdict;
  findings: Finding[];
  /** Why the measure is held, when it is. */
  reason?: string;
};

export type MotionReport = {
  file: string;
  fps: number;
  frames: number;
  pops: Measure;
  deadStops: Measure;
  stepping: Measure;
};

export class MotionCheckError extends Error {}

const abs = (file: string): string => resolvePath(file);

export function frameRate(file: string): number {
  if (!existsSync(file)) throw new MotionCheckError(`no such file: ${file}`);
  // Absolute, so a name that starts with "-" is not read as an option.
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams",
    "v:0", "-show_entries", "stream=r_frame_rate", "-of",
    "default=nw=1:nk=1", abs(file)], ffLimit("ffprobe")).toString().trim();
  const [a, b] = out.split("/").map(Number);
  if (!a || !b) throw new MotionCheckError(`no frame rate in ${file}`);
  return a / b;
}

/** Grey thumbnails of every frame as stored, none repeated or dropped. */
export function readThumbs(file: string): Promise<Uint8Array[]> {
  return new Promise((resolve, reject) => {
    const args = ["-v", "error", "-i", abs(file), "-fps_mode",
      "passthrough", "-vf",
      `scale=${THUMB_W}:${THUMB_H}:flags=area,format=gray`,
      "-f", "rawvideo", "-"];
    const p = spawn("ffmpeg", args, ffLimit("ffmpeg", args));
    const chunks: Buffer[] = [];
    p.stdout.on("data", (c: Buffer) => chunks.push(c));
    p.stderr.resume(); // unread warnings would stall the program
    p.on("error", reject);
    p.on("close", (code) => {
      if (code !== 0) {
        return reject(new MotionCheckError("ffmpeg could not read frames"));
      }
      const all = Buffer.concat(chunks);
      const size = THUMB_W * THUMB_H;
      resolve(Array.from({ length: Math.floor(all.length / size) },
        (_, i) => new Uint8Array(all.subarray(i * size, (i + 1) * size))));
    });
  });
}

/** Step between each frame and the next: `d[k]` is frame k to k+1. */
export function steps(frames: Uint8Array[]): number[] {
  return frames.slice(1).map((f, i) => distance(frames[i] as Uint8Array, f));
}

/** Frames where the picture changes at once: the first frame of the
 * next shot. A pop is a spike, a cut is one step that stays. */
export function findCuts(d: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < d.length - 1; i++) {
    const side = Math.max(d[i - 1] as number, d[i + 1] as number);
    if ((d[i] as number) >= CUT_MIN_STEP &&
      (d[i] as number) > CUT_SIDE_FACTOR * side) out.push(i + 1);
  }
  return out;
}

type Move = { start: number; end: number };

/** Runs of moving steps; still gaps up to GAP_MAX stay in the run. */
export function moves(d: number[]): Move[] {
  const out: Move[] = [];
  let cur: Move | null = null;
  d.forEach((v, k) => {
    if (v <= MOVE_MIN) return;
    if (cur && k - cur.end - 1 <= GAP_MAX) cur.end = k;
    else out.push((cur = { start: k, end: k }));
  });
  return out;
}

const at = (k: number, fps: number) => Math.round((k / fps) * 1000) / 1000;
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

function held(reason: string): Measure {
  return { verdict: "held for machine check", findings: [], reason };
}

function done(findings: Finding[]): Measure {
  return { verdict: findings.length ? "fail" : "pass", findings };
}

/** Pops: a single frame far from both neighbours (studio's scan). */
export function checkPops(frames: Uint8Array[], fps: number): Measure {
  if (frames.length < MIN_FRAMES) return held("too few frames");
  return done(findJumps(frames, fps).map((j) => ({
      frame: j.frame, seconds: at(j.frame, fps),
    detail: `steps ${pct(j.before)} in, ${pct(j.after)} out`,
  })));
}

/** Dead stops: a move that ends at speed with no ease. */
export function checkDeadStops(d: number[], fps: number): Measure {
  if (d.length + 1 < MIN_FRAMES) return held("too few frames");
  const runs = moves(d);
  if (!runs.length) return held("no motion to judge");
  const found: Finding[] = [];
  for (const m of runs) {
    const peak = Math.max(...d.slice(m.start, m.end + 1));
    const last = d[m.end] as number;
    const rest = d.slice(m.end + 1, m.end + 2 + GAP_MAX);
    const stays = rest.length > GAP_MAX && rest.every((v) => v <= MOVE_MIN);
    if (stays && last >= DEAD_MIN_STEP && last >= DEAD_PEAK_SHARE * peak) {
      found.push({
        frame: m.end + 1, seconds: at(m.end + 1, fps),
        detail: `last step ${pct(last)} is ${pct(last / peak)} of the ` +
          `fastest (${pct(peak)}); at rest next frame`,
      });
    }
  }
  return done(found);
}

/** Stepping: repeated frames inside a move, so it runs in held steps. */
export function checkStepping(d: number[], fps: number): Measure {
  if (d.length + 1 < MIN_FRAMES) return held("too few frames");
  const all = moves(d);
  if (!all.length) return held("no motion to judge");
  const runs = all.filter((m) => m.end - m.start + 1 >= STEP_MIN_FRAMES);
  if (!runs.length) return held("no move long enough to judge");
  const found: Finding[] = [];
  for (const m of runs) {
    const span = d.slice(m.start, m.end + 1);
    const repeats = span.filter((v) => v <= STILL_MAX).length;
    if (repeats / span.length < STEP_REPEAT_SHARE) continue;
    const rate = fps * (1 - repeats / span.length);
    found.push({
      frame: m.start, endFrame: m.end + 1, seconds: at(m.start, fps),
      detail: `${repeats} of ${span.length} steps repeat; ` +
        `effective ${rate.toFixed(1)} fps of ${fps.toFixed(1)}`,
    });
  }
  return done(found);
}

/** All three measures on one file. */
export async function motionChecks(file: string): Promise<MotionReport> {
  const fps = frameRate(file);
  const frames = await readThumbs(file);
  const d = steps(frames);
  return {
    file, fps, frames: frames.length,
    pops: checkPops(frames, fps),
    deadStops: checkDeadStops(d, fps),
    stepping: checkStepping(d, fps),
  };
}
