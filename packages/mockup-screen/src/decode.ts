// The recording, taken apart with the real ffmpeg: its picture size
// read with ffprobe, its frames written as small JPEGs at the clip's
// own rate, so a clip frame names its recording frame exactly (a
// browser <video> cannot be stepped to a frame with any certainty).
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { SCREEN_FORMATS, SCREEN_MAX_SOURCE_SECONDS } from "./spec";

export const SCREEN_MAX_SOURCE_BYTES = 300 * 1024 * 1024;
/** The longest edge of a decoded frame; a screen needs no more. */
export const SCREEN_FRAME_EDGE = 1280;

export type ScreenSource = { width: number; height: number };
export type ScreenFrames = ScreenSource & { dir: string; files: string[] };

const fail = (m: string): never => {
  throw new Error(`mockup-screen: ${m}`);
};

const exec = (cmd: string, args: string[]) => new Promise<string>(
  (ok, bad) => {
    const p = spawn(cmd, args);
    let out = "", err = "";
    p.stdout.on("data", (d) => { out += d; });
    p.stderr.on("data", (d) => { err += d; });
    p.on("error", bad);
    p.on("close", (c) => c === 0 ? ok(out)
      : bad(new Error(`${cmd} ${c}: ${err.trim().split("\n").pop()}`)));
  });

/** Refuses a file that is not a video recording we can open. */
export function screenCheckFile(file: string): void {
  if (!existsSync(file) || !statSync(file).isFile()) {
    fail("the recording is not there");
  }
  const ext = path.extname(file).toLowerCase();
  if (!SCREEN_FORMATS.includes(ext)) {
    fail(`a recording is ${SCREEN_FORMATS.join(", ")}, not ${ext || "bare"}`);
  }
  if (statSync(file).size > SCREEN_MAX_SOURCE_BYTES) {
    fail("the recording is over 300 MB; trim or compress it first");
  }
}

/** The recording's picture size; refuses a file with no picture. */
export async function screenProbe(file: string): Promise<ScreenSource> {
  screenCheckFile(file);
  let out: string;
  try {
    out = await exec("ffprobe", ["-v", "error", "-select_streams", "v:0",
      "-show_entries", "stream=width,height", "-of", "json", file]);
  } catch { return fail("the recording cannot be read as a video"); }
  const s = (JSON.parse(out) as { streams: { width: number;
    height: number }[] }).streams[0];
  if (!s || !(s.width >= 64 && s.height >= 64)) {
    return fail("the recording has no picture of at least 64 pixels");
  }
  return { width: s.width, height: s.height };
}

/** Writes the recording's frames, `fps` a second, from `start` for at
 * most `seconds`, into `dir`. A recording longer than the limit is
 * refused rather than cut: say how much to use with `trim`. */
export async function screenDecode(file: string, dir: string, o: {
  fps: number; start: number; seconds?: number }): Promise<ScreenFrames> {
  const src = await screenProbe(file);
  mkdirSync(dir, { recursive: true });
  const cap = SCREEN_MAX_SOURCE_SECONDS;
  const e = SCREEN_FRAME_EDGE;
  await exec("ffmpeg", ["-v", "error", "-y", "-ss", String(o.start), "-i",
    file, "-t", String((o.seconds ?? cap) + (o.seconds ? 0 : 1)), "-an",
    "-vf", `fps=${o.fps},scale='if(gt(iw,ih),min(${e},iw),-2)':`
    + `'if(gt(iw,ih),-2,min(${e},ih))'`, "-q:v", "3",
    path.join(dir, "s%05d.jpg")]).catch((err: Error) => {
    // a trim past the end: ffmpeg 6 writes nothing, ffmpeg 8 fails
    if (!err.message.includes("received no packets")) throw err;
  });
  const files = readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort()
    .map((f) => path.join(dir, f));
  if (files.length === 0) fail("no picture is left after the trim");
  if (o.seconds === undefined && files.length / o.fps > cap) {
    fail(`the recording runs past ${cap} s; say how much to use`);
  }
  return { ...src, dir, files };
}
