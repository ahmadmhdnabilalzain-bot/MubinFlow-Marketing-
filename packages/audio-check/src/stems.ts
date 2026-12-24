// Approved stems are frozen by their bytes, so a later version can be
// shown to have left them alone. Two versions are compared at equal
// loudness, by gain only: the louder is brought down, never the quieter
// up, so nothing clips and no level bump passes as an improvement.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";
import { measureLoudness } from "./loudness";

const exec = promisify(execFile);

export type StemFiles = Record<string, string>;
export type StemLock = Record<string, string>;

const digest = async (file: string): Promise<string> =>
  createHash("sha256").update(await readFile(file)).digest("hex");

/** A file deleted since it was frozen; any other fault is thrown. */
const gone = (e: NodeJS.ErrnoException): undefined => {
  if (e.code !== "ENOENT") throw e;
  return undefined;
};

export async function freezeStems(files: StemFiles): Promise<StemLock> {
  const out: StemLock = {};
  for (const [name, file] of Object.entries(files)) {
    out[name] = await digest(file);
  }
  return out;
}

/** The locked stems that are now missing or differ from the lock. */
export async function changedStems(lock: StemLock, files: StemFiles):
Promise<string[]> {
  if (Object.keys(lock).length === 0) {
    throw new Error("the lock holds no stem: nothing was checked");
  }
  const changed: string[] = [];
  for (const [name, hash] of Object.entries(lock)) {
    const file = files[name];
    const now = file && await digest(file).catch(gone);
    if (now !== hash) changed.push(name);
  }
  return changed;
}

export type EqualLoudness = { files: [string, string];
  gainDb: { a: number; b: number } };

/** Writes `a-level.wav` and `b-level.wav` into `dir`. */
export async function equalLoudness(a: string, b: string, dir: string):
Promise<EqualLoudness> {
  const [ma, mb] = await Promise.all([a, b].map(measureLoudness));
  // ebur128 reports silence as its -70 gate, not as minus infinity.
  if ([ma!, mb!].some((m) => !(m.lufs > -69))) {
    throw new Error("a version is silent: nothing to compare");
  }
  const target = Math.min(ma!.lufs, mb!.lufs);
  const gainDb = { a: target - ma!.lufs, b: target - mb!.lufs };
  const files: [string, string] = [join(dir, "a-level.wav"),
    join(dir, "b-level.wav")];
  for (const [src, gain, out] of [[a, gainDb.a, files[0]],
    [b, gainDb.b, files[1]]] as const) {
    const args = ["-v", "error", "-y", "-i", src, "-vn", "-af",
      `volume=${gain.toFixed(2)}dB`, out];
    await exec("ffmpeg", args, ffLimit("ffmpeg", args));
  }
  return { files, gainDb };
}
