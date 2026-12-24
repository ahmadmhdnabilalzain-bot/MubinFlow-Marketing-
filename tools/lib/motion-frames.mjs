// A judge cannot watch a film: each one is shown as three of its frames,
// start, middle and end, so the review sees what the visitor will.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FILM = /\.(mp4|webm|mov)$/i;
const AT = [0, 0.5, 0.95];

const seconds = (f) => Number(execFileSync('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration', '-of', 'csv=p=0', f])
  .toString().trim());

function framesOf(file) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));
  try {
    const long = seconds(file);
    return AT.map((at, i) => {
      const name = `${path.basename(file, path.extname(file))}-${i + 1}.jpg`;
      const out = path.join(dir, name);
      execFileSync('ffmpeg', ['-v', 'error', '-ss', String(long * at), '-i',
        file, '-frames:v', '1', '-q:v', '4', out]);
      return { name, bytes: fs.readFileSync(out) };
    });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** What the judge is sent for `files`: [{ name, bytes }]. */
/** A frame set (.tar) is not a picture: its films stand for it. */
export const seenFiles = (files) => files.filter((f) => !/\.tar$/i.test(f))
  .flatMap((f) => {
    const file = path.resolve(f);
    return FILM.test(file) ? framesOf(file)
      : [{ name: path.basename(file), bytes: fs.readFileSync(file) }];
  });
