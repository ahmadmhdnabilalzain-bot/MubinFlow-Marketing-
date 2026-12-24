import { chain, rgbTo709 } from "../../../tools/lib/rec709.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, statSync } from "node:fs";
import { dirname } from "node:path";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

/** Our own cap for a loop file, in bytes. Instagram publishes no cap for
 * a looping GIF; this matches the 15 MB the X GIF profile holds
 * (delivery-profiles, x.gif), which is the tighter of the figures we
 * have, so one file travels to every feed. */
export const LOOP_CAP_BYTES = 15_000_000;

export type GifOptions = {
  maxBytes?: number;
  /** First width tried; later tries narrow it. */
  width?: number;
  fps?: number;
};

export type GifResult = {
  out: string;
  bytes: number;
  width: number;
  fps: number;
  colours: number;
  attempts: number;
};

/** A GIF is motion like any other: 30 to 60 new frames a second. */
const MIN_FPS = 30;
const MAX_FPS = 60;

/** Widths and palettes tried in turn, richest first. The rate is never
 * lowered to fit; where no setting fits, use `makeLoopMp4`. */
const LADDER: { scale: number; colours: number }[] = [
  { scale: 1, colours: 256 }, { scale: 1, colours: 192 },
  { scale: 0.8, colours: 128 }, { scale: 0.6, colours: 96 },
  { scale: 0.5, colours: 64 }, { scale: 0.4, colours: 48 },
];

const sourceFps = (src: string): number => {
  const [num, den] = execFileSync("ffprobe", ["-v", "error",
    "-select_streams", "v:0", "-show_entries", "stream=avg_frame_rate",
    "-of", "csv=p=0", src]).toString().trim().split("/").map(Number);
  return Math.round((num! / den!) * 1000) / 1000;
};

function loopRate(src: string, asked = MIN_FPS): number {
  if (!(asked >= MIN_FPS && asked <= MAX_FPS)) {
    throw new RangeError(`a GIF runs at 30 to 60 frames a second, not `
      + `${asked}`);
  }
  const has = sourceFps(src);
  if (!(has >= asked - 0.05)) throw new RangeError(`${src} has ${has} `
    + `frames a second, under ${asked}: a frame is never repeated to reach `
    + "the rate");
  return asked;
}

const even = (n: number): number => Math.max(2, Math.round(n / 2) * 2);

/** Turn a rendered loop into a palette GIF that loops for ever and
 * stays under the cap: the richest setting that fits is kept. Throws
 * when even the plainest setting is over the cap. */
export function makeGif(src: string, out: string, o: GifOptions = {}):
  GifResult {
  const cap = o.maxBytes ?? LOOP_CAP_BYTES;
  const width = o.width ?? 1080;
  const fps = loopRate(src, o.fps);
  mkdirSync(dirname(out), { recursive: true });
  let attempts = 0;
  for (const step of LADDER) {
    attempts++;
    const w = even(width * step.scale);
    const vf = `fps=${fps},scale=${w}:-2:flags=lanczos,split[a][b];` +
      `[a]palettegen=max_colors=${step.colours}:stats_mode=full[p];` +
      `[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`;
    const args = ["-v", "error", "-y", "-i", src, "-filter_complex", vf,
      "-loop", "0", out];
    execFileSync("ffmpeg", args, ffLimit("ffmpeg", args));
    const bytes = statSync(out).size;
    if (bytes <= cap) {
      return { out, bytes, width: w, fps, colours: step.colours, attempts };
    }
  }
  rmSync(out, { force: true });   // the last try is over the cap: no file
  throw new RangeError(`no GIF setting fits ${cap} bytes for ${src}`);
}

export type LoopMp4Options = {
  /** How many times the loop plays in the file; players that do not
   * loop by themselves then still show it for a while. */
  plays?: number;
  maxBytes?: number;
};

export type LoopMp4Result = { out: string; bytes: number; plays: number };

/** A looping MP4: the loop repeated `plays` times (three by default) as
 * H.264 with 4:2:0 colour, even sides and the index at the front, so
 * it uploads as a normal video and a feed loops it. */
export function makeLoopMp4(src: string, out: string, o: LoopMp4Options = {}):
  LoopMp4Result {
  const plays = o.plays ?? 3;
  if (!Number.isInteger(plays) || plays < 1 || plays > 20) {
    throw new RangeError("plays must be a whole number from 1 to 20");
  }
  mkdirSync(dirname(out), { recursive: true });
  const crf = [20, 24, 28, 32];
  for (const c of crf) {
    const args = ["-v", "error", "-y", "-stream_loop", String(plays - 1),
      "-i", src, "-vf", chain("scale=trunc(iw/2)*2:trunc(ih/2)*2", rgbTo709()),
      "-c:v", "libx264", "-crf", String(c), "-preset", "medium",
      "-movflags", "+faststart", "-an", out];
    execFileSync("ffmpeg", args, ffLimit("ffmpeg", args));
    const bytes = statSync(out).size;
    if (bytes <= (o.maxBytes ?? LOOP_CAP_BYTES)) return { out, bytes, plays };
  }
  rmSync(out, { force: true });
  throw new RangeError(`no MP4 setting fits the cap for ${src}`);
}
