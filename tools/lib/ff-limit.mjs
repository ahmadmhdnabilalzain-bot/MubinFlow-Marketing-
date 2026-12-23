// The time limit of one ffmpeg or ffprobe call, from the length of what
// it works on, so a call that hangs ends and a long film is not cut off.
// Spread into the options of spawn, execFile or execFileSync.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const FLOOR = 5 * 60_000;
const PER_SECOND = 40_000; // forty times as long as the film runs
const UNKNOWN = 30 * 60_000;
const PROBE = 2 * 60_000;
const MOST = 2 ** 31 - 1; // the longest a timer holds

/** Milliseconds for a film of `seconds`; 0 is a length not known. */
export const limitFor = (seconds) => Math.min(MOST,
  seconds > 0 ? Math.round(FLOOR + seconds * PER_SECOND) : UNKNOWN);

function probed(file) {
  // a still picture has no length: not asked, there may be many
  if (/\.(png|jpe?g|webp)$/i.test(file) || !fs.existsSync(file)) return 0;
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries',
      'format=duration', '-of', 'csv=p=0', file], { timeout: 60_000,
      killSignal: 'SIGKILL', stdio: ['ignore', 'pipe', 'ignore'] });
    return Number(String(out).trim()) || 0;
  } catch {
    return 0; // the call itself will say what is wrong with the file
  }
}

/** The seconds the arguments work on: the inputs one after another, or
 * the longest span they state. 0 where it cannot be told. */
function lengthOf(args) {
  let sum = 0;
  let span = 0;
  let list = false;
  args.forEach((a, i) => {
    const next = String(args[i + 1] ?? '');
    if (a === '-i') {
      const lavfi = /\b(?:d|duration)=([\d.]+)/.exec(next);
      sum += lavfi ? Number(lavfi[1]) : probed(next);
    }
    if (a === '-t') span = Math.max(span, Number(next) || 0);
    if (a === '-f' && next === 'concat') list = true;
  });
  // a list of files is not read here: its films are not counted
  return list && span === 0 ? 0 : Math.max(sum, span);
}

/** `seconds` is for a caller that knows the length itself. */
export function ffLimit(cmd, args = [], seconds) {
  const timeout = /ffprobe[^/]*$/.test(cmd) ? PROBE
    : limitFor(seconds ?? lengthOf(args));
  return { timeout, killSignal: 'SIGKILL' };
}
