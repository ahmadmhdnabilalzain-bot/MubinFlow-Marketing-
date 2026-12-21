// Point and planar tracker. The Python job (py/track.py) follows
// corner features through a clip; this file checks what it says, keeps
// the one rule that matters (a lost track carries no position, and a
// track once lost stays lost) and turns a track into the small file a
// pin reads (`pinFile`).
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type { Verdict } from "./motion-checks";
import { pythonPath, VideoToolsError, type RunOptions } from "./run";

const JOB = fileURLToPath(new URL("../py/track.py", import.meta.url));

const Xy = z.tuple([z.number(), z.number()]);

const Row = z.object({
  frame: z.number().int().min(0),
  time: z.number(),
  found: z.boolean(),
  features: z.number().int().min(0),
  x: z.number().optional(),
  y: z.number().optional(),
  quad: z.array(Xy).length(4).optional(),
  reason: z.string().optional(),
}).superRefine((r, ctx) => {
  const has = r.x !== undefined || r.y !== undefined || r.quad;
  if (r.found && (r.x === undefined || r.y === undefined)) {
    ctx.addIssue({ code: "custom", message:
      `frame ${r.frame} is found but has no position` });
  }
  if (!r.found && (has || !r.reason)) {
    ctx.addIssue({ code: "custom", message: `frame ${r.frame} is lost ` +
      "and must carry a reason and no position" });
  }
});

const Raw = z.object({
  version: z.number(),
  engine: z.literal("opencv-lk"),
  mode: z.enum(["point", "plane"]),
  video: z.string(),
  start: z.number().int(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().positive(),
  frames: z.array(Row).min(1),
  lostAt: z.number().int().nullable(),
}).superRefine((t, ctx) => {
  const i = t.frames.findIndex((f) => !f.found);
  if (t.frames.slice(i < 0 ? t.frames.length : i).some((f) => f.found)) {
    ctx.addIssue({ code: "custom", message:
      "a lost track was picked up again; it must stay lost" });
  }
});

export type TrackFrame = z.infer<typeof Row>;
export type Track = z.infer<typeof Raw>;

export type TrackReport = {
  track: Track;
  /** Frames with a position, from the first frame on. */
  foundFrames: number;
  /** First lost frame, or null when the clip was followed to its end. */
  lostAt: number | null;
  verdict: Verdict;
  reason?: string;
};

export type TrackSpec =
  | { mode: "point"; at: [number, number]; radius?: number }
  | { mode: "plane"; quad: [number, number][] };

export type TrackOptions = RunOptions & {
  /** First frame of the clip to follow (default 0). */
  start?: number;
  /** Frames to follow (default: to the end). */
  frames?: number;
};

function run(args: string[], o: RunOptions): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const p = spawn(pythonPath(o.python), [JOB, ...args],
      { timeout: o.timeoutMs ?? 10 * 60_000 });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => {
      const line = out.trim().split("\n").pop() ?? "";
      let said: unknown;
      try {
        said = JSON.parse(line);
      } catch {
        said = undefined;
      }
      const words = (said as { error?: unknown } | undefined)?.error;
      if (code === 2 && typeof words === "string") {
        return reject(new VideoToolsError(words));
      }
      if (code !== 0 || said === undefined) return reject(
        new VideoToolsError(`the tracker failed: ${err.slice(-400)}`));
      resolve(said);
    });
  });
}

const bad = (m: string) => new VideoToolsError(m);

function checkNumbers(s: TrackSpec, o: TrackOptions): void {
  const nums = s.mode === "point" ? s.at : s.quad.flat();
  if (!nums.every(Number.isFinite)) throw bad(
    "the point or corners must be finite numbers");
  if (s.mode === "point" && s.radius !== undefined &&
    !(Number.isFinite(s.radius) && s.radius > 0)) {
    throw bad("radius must be a number above 0");
  }
  if (o.start !== undefined && !(Number.isInteger(o.start) && o.start >= 0)) {
    throw bad("start must be a whole number, 0 or more");
  }
  if (o.frames !== undefined && !(Number.isInteger(o.frames) &&
    o.frames >= 1)) throw bad("frames must be a whole number, 1 or more");
}

function argsOf(video: string, s: TrackSpec, o: TrackOptions): string[] {
  checkNumbers(s, o);
  const a: string[] = [s.mode, video];
  if (s.mode === "point") {
    a.push("--at", s.at.join(","));
    if (s.radius !== undefined) a.push("--radius", String(s.radius));
  } else {
    if (s.quad.length !== 4) throw new VideoToolsError(
      `a plane needs 4 corners, got ${s.quad.length}`);
    a.push("--quad", s.quad.flat().join(","));
  }
  if (o.start !== undefined) a.push("--start", String(o.start));
  if (o.frames !== undefined) a.push("--frames", String(o.frames));
  return a;
}

/** Follow a point or a plane through a clip. Never throws for a lost
 * track: that is a result (`lostAt`), reported in words. */
export async function trackClip(video: string, spec: TrackSpec,
  o: TrackOptions = {}): Promise<TrackReport> {
  const track = Raw.parse(await run(argsOf(video, spec, o), o));
  const found = track.frames.filter((f) => f.found).length;
  const lost = track.frames.find((f) => !f.found);
  return { track, foundFrames: found, lostAt: track.lostAt,
    verdict: lost ? "held for machine check" : "pass",
    ...(lost ? { reason: `the track is lost from frame ${lost.frame}: ` +
      `${lost.reason}` } : {}) };
}

/**
 * The stored track a pin reads: size and rate of the clip it was made
 * on, and one [x, y] per frame, or null where the track was lost. A
 * plane is pinned by its centre.
 */
export type PinFile = {
  width: number;
  height: number;
  fps: number;
  points: ([number, number] | null)[];
};

export function pinFile(t: Track): PinFile {
  return { width: t.width, height: t.height, fps: t.fps,
    points: t.frames.map((f) => (f.found ? [f.x!, f.y!] : null)) };
}
