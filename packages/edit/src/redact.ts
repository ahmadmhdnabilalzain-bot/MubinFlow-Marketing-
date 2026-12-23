// Redact: hide a pixel box in a clip by blur, pixelation or delogo.
// The caller gives the box; nothing here finds faces or logos. The
// result measures that the box changed and the rest of the frame did
// not, on one frame taken inside the redacted span.
import { END_709 } from "../../../tools/lib/rec709.mjs";
import { ff, ffmpeg, rgbAt } from "./ff";
import { probeSource } from "./probe";

export type RedactBox = { x: number; y: number; w: number; h: number;
  /** Seconds the redaction starts and ends; omit for the whole clip. */
  from?: number; to?: number };

export type RedactOptions = { box: RedactBox;
  mode?: "blur" | "pixelate" | "delogo";
  /** Blur radius or pixel block size; clamped to what the box allows. */
  strength?: number };

export type RedactResult = { output: string; seconds: number;
  width: number; height: number; fps: number;
  checks: { measuredAt: number; insideDiff: number; outsideDiff: number;
    insideChanged: boolean; outsideUnchanged: boolean } };

/** Throws naming any filter the installed FFmpeg lacks. */
export async function needFilters(tool: string, names: string[]) {
  const r = await ff("ffmpeg", ["-hide_banner", "-filters"]);
  for (const n of names) {
    if (!new RegExp(`\\s${n}\\s`).test(r.out)) {
      throw new Error(`${tool}: this FFmpeg has no "${n}" filter`);
    }
  }
}

const whole = (n: number) => Number.isInteger(n);

/** Refuses a box that is empty, not whole pixels or off the frame. */
function checkBox(b: RedactBox, W: number, H: number, mode: string) {
  const bad = (why: string): never => {
    throw new Error(`redact: ${why}`); };
  if (![b.x, b.y, b.w, b.h].every(whole)) {
    bad("box values must be whole pixels");
  }
  if (b.w <= 0 || b.h <= 0) bad(`box is empty (${b.w} x ${b.h})`);
  if (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H) {
    bad(`box ${b.x},${b.y} ${b.w}x${b.h} is outside the ${W}x${H} frame`);
  }
  // delogo reads a one-pixel border around the box
  if (mode === "delogo" && (b.x < 1 || b.y < 1
    || b.x + b.w >= W || b.y + b.h >= H)) {
    bad("delogo needs the box at least one pixel inside the frame edge");
  }
  const { from, to } = b;
  if (from !== undefined && !(from >= 0)) bad("start second is below 0");
  if (to !== undefined && !(to > (from ?? 0))) {
    bad("end second must be after the start second");
  }
}

/** The filter graph for one box and mode. */
function graph(o: RedactOptions, b: RedactBox): string {
  const mode = o.mode ?? "blur";
  const on = b.from !== undefined || b.to !== undefined
    ? `:enable='between(t,${b.from ?? 0},${b.to ?? 1e9})'` : "";
  if (mode === "delogo") {
    return `[0:v]delogo=x=${b.x}:y=${b.y}:w=${b.w}:h=${b.h}${on},${END_709}[v]`;
  }
  const small = Math.min(b.w, b.h);
  const s = Math.max(1, Math.round(o.strength ?? 20));
  const fx = mode === "blur"
    ? `boxblur=${Math.min(s, Math.floor(small / 2) - 1 || 1)}:3`
    : `pixelize=w=${Math.min(s, b.w)}:h=${Math.min(s, b.h)}`;
  return `[0:v]split[a][b];[b]crop=${b.w}:${b.h}:${b.x}:${b.y},${fx}[c];`
    + `[a][c]overlay=${b.x}:${b.y}${on},${END_709}[v]`;
}

/** Mean absolute difference of two RGB frames inside and outside a box. */
function diffs(a: Uint8Array, c: Uint8Array, W: number, b: RedactBox) {
  let ins = 0;
  let out = 0;
  let nIn = 0;
  let nOut = 0;
  for (let i = 0; i < a.length; i += 3) {
    const px = (i / 3) % W;
    const py = Math.floor(i / 3 / W);
    const d = (Math.abs((a[i] ?? 0) - (c[i] ?? 0))
      + Math.abs((a[i + 1] ?? 0) - (c[i + 1] ?? 0))
      + Math.abs((a[i + 2] ?? 0) - (c[i + 2] ?? 0))) / 3;
    const inside = px >= b.x && px < b.x + b.w
      && py >= b.y && py < b.y + b.h;
    if (inside) { ins += d; nIn++; } else { out += d; nOut++; }
  }
  return { inside: nIn ? ins / nIn : 0, outside: nOut ? out / nOut : 0 };
}

/** Redacts a box of `input` into `output` and measures the result. */
export async function redact(input: string, output: string,
  o: RedactOptions): Promise<RedactResult> {
  const src = await probeSource(input);
  if (!src.video) throw new Error(`redact: ${input} has no picture`);
  const { width: W, height: H } = src.video;
  const mode = o.mode ?? "blur";
  checkBox(o.box, W, H, mode);
  await needFilters("redact", mode === "delogo" ? ["delogo"]
    : mode === "blur" ? ["boxblur", "overlay"] : ["pixelize", "overlay"]);
  if ((o.box.from ?? 0) >= src.seconds) {
    throw new Error("redact: start second is past the end of the clip");
  }
  await ffmpeg(["-i", input, "-filter_complex", graph(o, o.box),
    "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "12",
    "-pix_fmt", "yuv420p", "-c:a", "copy", output]);
  const out = await probeSource(output);
  if (!out.video) throw new Error("redact: the result has no picture");
  const end = Math.min(o.box.to ?? src.seconds, src.seconds);
  const at = Math.min(((o.box.from ?? 0) + end) / 2,
    Math.max(0, src.seconds - 1 / src.video.fps));
  // the source is read as the output was marked, so only the box counts
  const [a, c] = await Promise.all([rgbAt(input, at, W, H, END_709),
    rgbAt(output, at, W, H)]);
  const d = diffs(a, c, W, o.box);
  return { output, seconds: out.seconds, width: out.video.width,
    height: out.video.height, fps: out.video.fps,
    checks: { measuredAt: at, insideDiff: d.inside, outsideDiff: d.outside,
      insideChanged: d.inside > 1, outsideUnchanged: d.outside < 1 } };
}
