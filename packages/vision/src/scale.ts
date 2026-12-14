// The downscale: FFmpeg, as the film tools use, so no library is added.
// A picture is shrunk to fit a square of `edge` pixels, keeping its
// proportions and its format; one already smaller is never enlarged.
import { execFile } from "node:child_process";
import { rename, rm } from "node:fs/promises";
import { promisify } from "node:util";

const run = promisify(execFile);

/** Shrinks the file at `path` in place; false where it could not. */
export type Scaler = (path: string, edge: number) => Promise<boolean>;

export const ffmpegScaler: Scaler = async (path, edge) => {
  const out = `${path}.scaled${path.slice(path.lastIndexOf("."))}`;
  const fit = `scale='min(${edge},iw)':'min(${edge},ih)':`
    + "force_original_aspect_ratio=decrease";
  try {
    await run("ffmpeg", ["-v", "error", "-y", "-i", path, "-vf", fit,
      "-frames:v", "1", out], { timeout: 30_000 });
    await rename(out, path);
    return true;
  } catch {
    await rm(out, { force: true });
    return false;
  }
};
