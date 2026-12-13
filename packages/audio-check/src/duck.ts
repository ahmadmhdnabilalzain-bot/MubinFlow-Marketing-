// Ducks music under speech: the voice drives a side-chain compressor
// on the music, then the two are mixed. Plain ffmpeg, no model.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

export type DuckOptions = { threshold?: number; ratio?: number;
  attackMs?: number; releaseMs?: number };

export function duckFilter(o: DuckOptions = {}): string {
  const { threshold = 0.04, ratio = 8, attackMs = 20,
    releaseMs = 400 } = o;
  return "[1:a]asplit=2[sc][v];[0:a][sc]sidechaincompress="
    + `threshold=${threshold}:ratio=${ratio}:attack=${attackMs}:`
    + `release=${releaseMs}[d];[d][v]amix=inputs=2:normalize=0[o]`;
}

/** Writes `out`: `music` lowered whenever `voice` speaks. */
export async function duck(music: string, voice: string, out: string,
  o: DuckOptions = {}): Promise<void> {
  await exec("ffmpeg", ["-hide_banner", "-y", "-i", music, "-i", voice,
    "-filter_complex", duckFilter(o), "-map", "[o]", out],
  { maxBuffer: 1 << 26 });
}
