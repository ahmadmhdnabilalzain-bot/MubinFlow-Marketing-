// An animatic: the storyboard stills held for their seconds, the shot
// id burned in, with an optional scratch audio, as one MP4 made
// through FFmpeg. It costs nothing, so a film can be seen before it
// is paid for. It makes no claim about how the film will look.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { VideoToolsError } from "./run";

export type AnimaticShot = {
  /** Shot id as in the shot table, e.g. "s1-2". */
  id: string;
  seconds: number;
  /** Path of the still for the shot. */
  frame: string;
};

export type AnimaticOptions = {
  /** Scratch audio; padded with silence or cut to the film length. */
  audio?: string;
  width?: number;
  height?: number;
  fps?: number;
  /** A font file for the shot ids, when the system has no default. */
  fontFile?: string;
};

export type AnimaticResult = {
  path: string;
  /** Length of the film: the frames written divided by the rate. */
  seconds: number;
  fps: number;
  shots: { id: string; start: number; end: number }[];
  audio: { seconds: number; padded: boolean; cut: boolean } | null;
};

export class AnimaticError extends VideoToolsError {}

const ID = /^[A-Za-z0-9._-]+$/;

function check(shots: AnimaticShot[]): void {
  if (shots.length === 0) throw new AnimaticError("no shots to show");
  const seen = new Set<string>();
  for (const s of shots) {
    if (!ID.test(s.id)) {
      throw new AnimaticError(`shot id "${s.id}" must be letters, ` +
        "digits, dot, dash or underscore");
    }
    if (seen.has(s.id)) throw new AnimaticError(`shot ${s.id} is twice`);
    seen.add(s.id);
    if (!(s.seconds > 0) || !Number.isFinite(s.seconds)) {
      throw new AnimaticError(`shot ${s.id} needs seconds above zero`);
    }
    if (!existsSync(s.frame)) {
      throw new AnimaticError(
        `shot ${s.id} has no frame at ${s.frame}`);
    }
  }
}

/** Seconds of a media file, by ffprobe. */
export function mediaSeconds(file: string): number {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "format=duration", "-of", "default=nw=1:nk=1", file]);
  const n = Number(out.toString().trim());
  if (!Number.isFinite(n)) {
    throw new AnimaticError(`cannot read the length of ${file}`);
  }
  return n;
}

function cell(i: number, s: AnimaticShot, w: number, h: number,
  fps: number, font?: string): string {
  const f = font ? `:fontfile=${font.replace(/[:\\]/g, "\\$&")}` : "";
  const size = Math.max(14, Math.round(h / 18));
  return `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,` +
    `pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${fps},` +
    `drawtext=text='${s.id}':x=${size}:y=${size}:fontsize=${size}` +
    `:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8${f}[v${i}]`;
}

export function animatic(shots: AnimaticShot[], out: string,
  o: AnimaticOptions = {}): AnimaticResult {
  check(shots);
  const [w, h, fps] = [o.width ?? 1280, o.height ?? 720, o.fps ?? 30];
  const frames = shots.map((s) => Math.max(1, Math.round(s.seconds * fps)));
  const total = frames.reduce((a, b) => a + b, 0) / fps;
  if (o.audio && !existsSync(o.audio)) {
    throw new AnimaticError(`no audio at ${o.audio}`);
  }
  const args = ["-y", "-v", "error"];
  shots.forEach((s, i) => args.push("-loop", "1", "-framerate",
    String(fps), "-t", String(frames[i]! / fps), "-i", s.frame));
  const parts = shots.map((s, i) => cell(i, s, w, h, fps, o.fontFile));
  const joined = shots.map((_, i) => `[v${i}]`).join("");
  parts.push(`${joined}concat=n=${shots.length}:v=1:a=0[v]`);
  if (o.audio) {
    args.push("-i", o.audio);
    parts.push(`[${shots.length}:a]apad=whole_dur=${total},` +
      `atrim=0:${total}[a]`);
  }
  args.push("-filter_complex", parts.join(";"), "-map", "[v]");
  if (o.audio) args.push("-map", "[a]", "-c:a", "aac", "-b:a", "128k");
  args.push("-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps),
    "-movflags", "+faststart", out);
  mkdirSync(dirname(out), { recursive: true });
  execFileSync("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
  return result(shots, frames, fps, total, out, o.audio);
}

function result(shots: AnimaticShot[], frames: number[], fps: number,
  total: number, out: string, audio?: string): AnimaticResult {
  let t = 0;
  const spans = shots.map((s, i) => {
    const start = t;
    t += frames[i]! / fps;
    return { id: s.id, start, end: t };
  });
  const a = audio ? mediaSeconds(audio) : null;
  return { path: out, seconds: total, fps, shots: spans,
    audio: a === null ? null : { seconds: a, padded: a < total - 0.02,
      cut: a > total + 0.02 } };
}
