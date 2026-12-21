// The picture scan of a delivered file: one decode at 96x54 grey, with
// each frame's mean change, whether it is one flat tone, and any small
// patch that shows in a single frame and is gone in the next (a stray
// flash too small to move the whole-frame mean). Our own code; method
// idea from the MIT-licensed Cinetic project (see tools/NOTICE).
import { spawn, execFileSync } from 'node:child_process';

export const W = 96;
export const H = 54;
/** A frame is one flat tone when its range is under this (of 255). */
export const FLAT_RANGE = 9;
/** A patch pixel: the middle frame differs by more than this from both
 * neighbours, which agree to within AGREE. [judgment] */
export const PATCH_STEP = 15;
export const AGREE = 9;
/** A flash patch is at least this many pixels square. */
export const PATCH = 4;
/** Frames whose change is under this are standing still (of 255). */
export const STILL = 0.075;

/** The first PATCH x PATCH block of flagged pixels, as fractions of the
 * frame [x, y] of its top-left corner, or null. */
export function flashPatch(prev, mid, next) {
  const flag = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i += 1) {
    flag[i] = Math.abs(prev[i] - mid[i]) > PATCH_STEP
      && Math.abs(prev[i] - next[i]) < AGREE
      && Math.abs(mid[i] - next[i]) > PATCH_STEP ? 1 : 0;
  }
  const sat = new Int32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      sat[(y + 1) * (W + 1) + x + 1] = flag[y * W + x] + sat[y * (W + 1)
        + x + 1] + sat[(y + 1) * (W + 1) + x] - sat[y * (W + 1) + x];
    }
  }
  for (let y = 0; y + PATCH <= H; y += 1) {
    for (let x = 0; x + PATCH <= W; x += 1) {
      const n = sat[(y + PATCH) * (W + 1) + x + PATCH] - sat[y * (W + 1)
        + x + PATCH] - sat[(y + PATCH) * (W + 1) + x] + sat[y * (W + 1) + x];
      if (n === PATCH * PATCH) return [round(x / W), round(y / H)];
    }
  }
  return null;
}

const round = (n) => Math.round(n * 1000) / 1000;

/** Runs of true flags of at least `min`, as [first, last]. */
export function runsOf(flags, min = 1) {
  const out = [];
  let start = -1;
  [...flags, false].forEach((f, i) => {
    if (f && start < 0) start = i;
    if (!f && start >= 0) {
      if (i - start >= min) out.push([start, i - 1]);
      start = -1;
    }
  });
  return out;
}

/** The scan of a file: per-frame change, flat frames, flashes. */
export function scanPictures(file) {
  const size = W * H;
  const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-map',
    '0:v:0', '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-fps_mode',
    'passthrough', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe',
    'pipe'] });
  const out = { change: [], flat: [], flashes: [] };
  let pending = Buffer.alloc(0), prev = null, mid = null, err = '';
  const take = (px) => {
    out.change.push(mid ? meanDiff(px, mid) : 0);
    out.flat.push(Math.max(...px) - Math.min(...px) < FLAT_RANGE);
    if (prev && mid) {
      const at = flashPatch(prev, mid, px);
      if (at) out.flashes.push({ frame: out.change.length - 2, at });
    }
    prev = mid; mid = px;
  };
  return new Promise((resolve, reject) => {
    ff.stderr.on('data', (d) => { err += d; });
    ff.stdout.on('data', (chunk) => {
      pending = Buffer.concat([pending, chunk]);
      while (pending.length >= size) {
        take(Uint8Array.from(pending.subarray(0, size)));
        pending = pending.subarray(size);
      }
    });
    ff.on('error', reject);
    ff.on('close', (c) => c === 0 && out.change.length
      ? resolve(out) : reject(new Error(`frame decode failed: ${err}`)));
  });
}

function meanDiff(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i += 1) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}

/** Frames whose presentation step is not one frame: index where the
 * gap to the one before differs from 1/fps by more than 15%. */
export function irregularStamps(file, fps) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error',
    '-select_streams', 'v:0', '-show_entries', 'packet=pts_time', '-of',
    'json', file], { encoding: 'utf8', maxBuffer: 1 << 28 }));
  const pts = j.packets.map((p) => Number(p.pts_time))
    .filter(Number.isFinite).sort((a, b) => a - b);
  const bad = [];
  for (let i = 1; i < pts.length; i += 1) {
    if (Math.abs((pts[i] - pts[i - 1]) * fps - 1) > 0.15) bad.push(i);
  }
  return bad;
}
