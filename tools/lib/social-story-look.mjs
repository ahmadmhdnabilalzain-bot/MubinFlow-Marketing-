// The rendered film, measured: each beat's settled frame must be filled
// by its subject or type, and nothing may stand still for long.
import { execFileSync } from 'node:child_process';

const SAFE = { x: 65, y: 269, w: 950, h: 979 };
const CELL = 40;
/** The share of the safe area a beat's content must own. */
export const FILL = 2 / 3;
/** Seconds the screen may hold the same picture. */
export const STILL = 1.2;
const RATE = 5;

const gray = (args, w, h) => {
  const raw = execFileSync('ffmpeg', ['-v', 'error', ...args, '-f',
    'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 512 * 1024 * 1024 });
  return Array.from({ length: Math.floor(raw.length / (w * h)) }, (_v, i) =>
    raw.subarray(i * w * h, (i + 1) * w * h));
};

/** One frame of a film, or a still, at half size. */
export const halfGray = (file, seconds = 0) => gray(['-ss',
  String(seconds), '-i', file, '-frames:v', '1', '-vf', 'scale=540:960'],
540, 960)[0];

/** The safe area as a grid of cells: does this one differ from bare? */
function cells(frame, bare) {
  const n = CELL / 2;
  const cols = Math.ceil(SAFE.w / CELL);
  const rows = Math.ceil(SAFE.h / CELL);
  return Array.from({ length: rows }, (_r, r) => Array.from({ length: cols },
    (_c, c) => {
      let sum = 0;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const at = (Math.floor(SAFE.y / 2) + r * n + y) * 540
            + Math.floor(SAFE.x / 2) + c * n + x;
          sum += Math.abs((frame[at] ?? 0) - (bare[at] ?? 0));
        }
      }
      return sum / (n * n) > 5;
    }));
}

/** Share of the safe area the content owns: each band from its first
 * cell to its last, gaps of one or two bands
 * (leading) counted as owned. */
export function coverage(frame, bare) {
  const spans = cells(frame, bare).map((row) => (row.includes(true)
    ? row.lastIndexOf(true) - row.indexOf(true) + 1 : 0));
  // one or two empty bands between content are its leading, not a hole
  const near = (i, step) => spans[i + step] || spans[i + 2 * step] || 0;
  const filled = spans.map((s, i) => s || Math.min(near(i, -1),
    near(i, 1)));
  const cols = Math.ceil(SAFE.w / CELL);
  return filled.reduce((a, b) => a + b, 0) / (cols * spans.length);
}

/** Grey frames of the safe area, small, `RATE` a second. */
export const motionFrames = (file) => gray(['-i', file, '-vf',
  `fps=${RATE},crop=${SAFE.w}:${SAFE.h}:${SAFE.x}:${SAFE.y},scale=120:124`],
120, 124);

/** The longest stretch, in seconds, in which the picture hardly changes:
 * fewer than one pixel in a hundred moving by more than a shade. */
export function longestStill(frames) {
  const moved = (a, b) => a.reduce((n, v, i) => n
    + (Math.abs(v - b[i]) > 6 ? 1 : 0), 0) / a.length;
  let worst = 0;
  let from = 0;
  for (let i = 1; i < frames.length; i++) {
    if (moved(frames[from], frames[i]) > 0.01) from = i;
    else if (i - from > worst) worst = i - from;
  }
  return worst / RATE;
}

export const fillFault = (share, n) => (share >= FILL ? []
  : [`beat ${n}: its words and drawing own only ${Math.round(share * 100)}`
    + ' per cent of the screen; two thirds at least. Give the beat a moment '
    + 'to draw (a thread, a record, a scene) or more to say']);
export const stillFault = (seconds) => (seconds <= STILL ? []
  : [`the screen stands still for ${seconds} seconds; ${STILL} at most`]);
