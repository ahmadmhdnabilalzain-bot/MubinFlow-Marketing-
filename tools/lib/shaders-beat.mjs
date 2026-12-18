// Helpers of tools/shaders-beat.mjs (LEDGER 4nt, 4oa): the stills of a
// held HorizonX shader capture and the file name of a verdict.
// Rival stills come from the held motion.webm: every second, cropped to
// the stage, only from seconds where the page was laid out as designed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** The stage in a 960x600 recording of the 1280x800 page, and the part
 * of it that the control bar covers at the bottom. */
export const STAGE = { x: 277, y: 11, w: 436, h: 522 };
const DARK = 70;

/** Whether a frame is laid out as designed: the dark panels sit on both
 * sides of the stage (not the grey of an unpainted page). */
export function laidOut(left, right) {
  return left.every((v) => v < DARK) && right.every((v) => v < DARK);
}

/** Whether the stage of a frame shows a picture (not blank or a
 * spinner): the spread of its pixels, 0 to 1. */
export const hasPicture = (spread) => spread > 0.03;

/** The first run of `n` consecutive indices that all pass. */
export function firstRun(ok, n) {
  for (let i = 0; i + n <= ok.length; i++) {
    if (ok.slice(i, i + n).every(Boolean)) return i;
  }
  return -1;
}

const im = (...a) => execFileSync('convert', a, { encoding: 'utf8' });
const rgb = (png, x, y) => im(png, '-crop', `1x1+${x}+${y}`, '+repage',
  '-format', '%[fx:int(255*r)] %[fx:int(255*g)] %[fx:int(255*b)]', 'info:')
  .trim().split(' ').map(Number);

/** Three one-second-apart stills of the stage: file paths in `out`, or
 * null when no such three seconds exist (then the row cannot be judged
 * on motion). `webm` is a path on disk. */
export function theirStills(webm, out, seconds = 70) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beat-'));
  try {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', webm, '-t',
      String(seconds), '-vf', 'fps=1', path.join(tmp, 'f%03d.png')]);
    const names = fs.readdirSync(tmp).sort();
    const ok = names.map((n) => {
      const f = path.join(tmp, n);
      const L = [rgb(f, STAGE.x - 6, 200), rgb(f, STAGE.x - 6, 400)];
      const R = [rgb(f, STAGE.x + STAGE.w + 6, 200),
        rgb(f, STAGE.x + STAGE.w + 6, 400)];
      if (!laidOut(L.flat(), R.flat())) return false;
      const sp = Number(im(f, '-crop',
        `${STAGE.w}x${STAGE.h}+${STAGE.x}+${STAGE.y}`, '+repage',
        '-colorspace', 'Gray', '-format', '%[fx:standard_deviation]',
        'info:'));
      return hasPicture(sp);
    });
    const at = firstRun(ok, 3);
    if (at < 0) return null;
    fs.mkdirSync(out, { recursive: true });
    return [0, 1, 2].map((i) => {
      const dst = path.join(out, `rival-${i + 1}.png`);
      im(path.join(tmp, names[at + i]), '-crop',
        `${STAGE.w}x${STAGE.h}+${STAGE.x}+${STAGE.y}`, '+repage',
        '-resize', '654x783!', dst);
      return dst;
    });
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

/** The file a verdict is filed in. */
export const verdictName = (lookId, round) => `${lookId}-r${round}.json`;
