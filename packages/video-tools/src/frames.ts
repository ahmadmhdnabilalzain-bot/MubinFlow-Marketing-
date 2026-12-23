// Grab single frames of a clip as PNG with FFmpeg: the last frame to
// chain the next shot, the first to check a start, any one by time.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { VideoToolsError } from "./run";

export type FrameOptions = {
  /** FFmpeg and FFprobe programs; the ones on the path by default. */
  ffmpeg?: string;
  ffprobe?: string;
  timeoutMs?: number;
};

export type Frame = {
  /** The PNG written. */
  path: string;
  /** Seconds into the clip; for the last frame, the clip's length. */
  timeS: number;
};

type Run = { code: number; out: string; err: string };

function run(cmd: string, args: string[], timeoutMs: number):
  Promise<Run> {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 1 << 24 },
      (e, out, err) => {
        const code = e ? (typeof e.code === "number" ? e.code : 1) : 0;
        const missing = e && e.code === "ENOENT" ? `${cmd} is not installed`
          : "";
        resolve({ code, out: String(out), err: missing || String(err) });
      });
  });
}

function need(video: string): void {
  if (!video || !existsSync(video) || !statSync(video).isFile()) {
    throw new VideoToolsError(`the clip "${video}" does not exist, so no `
      + "frame can be taken from it");
  }
}

/** Length of the clip in seconds; refuses a file with no picture. */
async function lengthOf(video: string, o: FrameOptions): Promise<number> {
  const r = await run(o.ffprobe ?? "ffprobe", ["-v", "error",
    "-select_streams", "v:0", "-show_entries",
    "stream=codec_type:format=duration", "-of", "json", resolve(video)],
  o.timeoutMs ?? 60_000);
  if (r.code !== 0) {
    throw new VideoToolsError(`the file "${video}" is not a clip FFmpeg `
      + `can read: ${r.err.trim().slice(-200)}`);
  }
  const j = JSON.parse(r.out) as { streams?: unknown[];
    format?: { duration?: string } };
  if (!j.streams?.length) {
    throw new VideoToolsError(`the file "${video}" has no picture, so `
      + "no frame can be taken from it");
  }
  return Number(j.format?.duration ?? 0);
}

/** One frame when `one`; otherwise every frame from the seek point
 * is written over the same file, so the last one stays. */
async function grab(video: string, out: string, seek: string[],
  one: boolean, o: FrameOptions): Promise<boolean> {
  mkdirSync(dirname(out), { recursive: true });
  rmSync(out, { force: true });
  const r = await run(o.ffmpeg ?? "ffmpeg", ["-y", "-v", "error",
    ...seek, "-i", video, "-an", ...(one ? ["-frames:v", "1"] : []),
    "-update", "1", "-c:v", "png",
    "-f", "image2", out], o.timeoutMs ?? 5 * 60_000);
  if (r.code !== 0) {
    throw new VideoToolsError(`the frame could not be taken from "${
      video}": ${r.err.trim().slice(-200)}`);
  }
  return existsSync(out) && statSync(out).size > 0;
}

/** The very first frame of the clip. */
export async function firstFrame(video: string, out: string,
  o: FrameOptions = {}): Promise<Frame> {
  need(video);
  await lengthOf(video, o);
  if (!(await grab(video, out, [], true, o))) {
    throw new VideoToolsError(`"${video}" gave no first frame`);
  }
  return { path: out, timeS: 0 };
}

/**
 * The last frame of the clip. It seeks to the final second, then to
 * the final minute, then reads the whole clip, so a clip whose last
 * frame sits far from its end (a variable frame rate) still works.
 */
export async function lastFrame(video: string, out: string,
  o: FrameOptions = {}): Promise<Frame> {
  need(video);
  const durationS = await lengthOf(video, o);
  for (const back of ["-1", "-60", ""]) {
    const seek = back ? ["-sseof", back] : [];
    if (await grab(video, out, seek, false, o)) {
      return { path: out, timeS: durationS };
    }
  }
  throw new VideoToolsError(`"${video}" gave no last frame`);
}

/** The frame showing at `timeS` seconds; a time outside the clip is
 * refused with the clip's length. */
export async function frameAt(video: string, out: string, timeS: number,
  o: FrameOptions = {}): Promise<Frame> {
  need(video);
  if (!Number.isFinite(timeS) || timeS < 0) {
    throw new VideoToolsError(`the time ${timeS} s is not a point in `
      + "a clip: it must be zero or more");
  }
  const durationS = await lengthOf(video, o);
  if (timeS > durationS) {
    throw new VideoToolsError(`the time ${timeS} s is after the end of `
      + `"${video}", which is ${durationS.toFixed(3)} s long`);
  }
  if (!(await grab(video, out, ["-ss", String(timeS)], true, o))) {
    // Between the last frame's start and the clip's end the seek
    // finds nothing; the last frame is the one showing then.
    const last = await lastFrame(video, out, o).catch(() => null);
    if (!last) {
      throw new VideoToolsError(`"${video}" has no frame at ${timeS} s`);
    }
  }
  return { path: out, timeS };
}
