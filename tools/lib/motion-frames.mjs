// A judge cannot watch a film: each one is shown as a frame for every
// second of it, in order and named with its time, so a thing that jumps,
// changes or vanishes is seen. Smoothness of movement is not.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FILM = /\.(mp4|webm|mov)$/i;
/** A frame a second: never under three, never over twelve. */
const times = (long) => {
  const n = Math.min(12, Math.max(3, Math.ceil(long)));
  return Array.from({ length: n }, (_, i) => long * 0.95 * i / (n - 1));
};

const seconds = (f) => Number(execFileSync('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration', '-of', 'csv=p=0', f])
  .toString().trim());

function framesOf(file) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));
  try {
    const long = seconds(file);
    return times(long).map((at, i) => {
      const name = `${path.basename(file, path.extname(file))}-${String(i + 1)
        .padStart(2, '0')}-at-${at.toFixed(1)}s.jpg`;
      const out = path.join(dir, name);
      execFileSync('ffmpeg', ['-v', 'error', '-ss', String(at), '-i',
        file, '-frames:v', '1', '-q:v', '4', out]);
      return { name, bytes: fs.readFileSync(out) };
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** What the judge is sent for `files`: [{ name, bytes }]. */
export const seenFiles = (files) => files.flatMap((f) => {
  const file = path.resolve(f);
  return FILM.test(file) ? framesOf(file)
    : [{ name: path.basename(file), bytes: fs.readFileSync(file) }];
});
