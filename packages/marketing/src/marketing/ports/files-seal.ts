// A film the system makes is kept without an edit list: the delivery
// profiles refuse one, so the file that is watched has to be the file
// that is sent. Picture and sound are copied, never encoded again. The
// sound's priming packet (timed before nought) is dropped, so the
// sound stays with its picture. A file that cannot be rewritten is
// kept as it is, and the delivery check refuses it later.
import { execFile } from "node:child_process";
import { mkdtemp, open, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { boxFacts } from "@payroll/marketing-delivery-profiles";
import { ffLimit } from "../../../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);

/** The `moov` box of an MP4, found by its box headers so that the
 * pictures are never read; null when there is none. */
async function moovOf(file: string): Promise<Buffer | null> {
  const f = await open(file, "r");
  try {
    const { size: end } = await f.stat();
    const head = Buffer.alloc(16);
    for (let at = 0; at + 8 <= end;) {
      await f.read(head, 0, 16, at);
      const short = head.readUInt32BE(0);
      const size = short === 1 ? Number(head.readBigUInt64BE(8)) : short;
      if (size < 8 || at + size > end) return null;
      if (head.toString("latin1", 4, 8) === "moov") {
        const box = Buffer.alloc(size);
        await f.read(box, 0, size, at);
        return box;
      }
      at += size;
    }
    return null;
  } finally {
    await f.close();
  }
}

export type Sealed = { path: string; drop(): Promise<void> };

/** A copy of the film without its edit list, to store in its place;
 * null when the file has none or cannot be rewritten. */
export async function marketingSealedFilm(file: string):
Promise<Sealed | null> {
  const moov = await moovOf(file);
  if (!moov || !boxFacts(moov).editLists) return null;
  const dir = await mkdtemp(path.join(os.tmpdir(), "sealed-film-"));
  const drop = () => rm(dir, { recursive: true, force: true });
  const out = path.join(dir, "film.mp4");
  const args = ["-v", "error", "-y", "-i", path.resolve(file), "-map", "0",
    "-c", "copy", "-bsf:a", "noise=drop=lt(pts\\,0)", "-map_metadata", "-1",
    "-fflags", "+bitexact", "-use_editlist", "0", "-movflags",
    "+faststart+negative_cts_offsets", out];
  try {
    await exec("ffmpeg", args, ffLimit("ffmpeg", args));
    return { path: out, drop };
  } catch {
    await drop();
    return null;
  }
}
