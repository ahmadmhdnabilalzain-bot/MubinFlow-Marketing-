// A scan for single-frame jumps in a written film: a frame that is
// far from both neighbours while its neighbours are close to each
// other. A cut is one big step, not a spike, and is not reported.
import { spawn } from 'node:child_process';
import type { Jump } from './types';

const W = 96;
const H = 54;

/** Gray thumbnails of every frame, one process, one pass. */
function thumbs(file: string): Promise<Uint8Array[]> {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-vf',
      `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-']);
    const chunks: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => chunks.push(c));
    p.on('error', reject);
    p.on('close', (code) => {
      if (code !== 0) return reject(new Error('ffmpeg failed scanning'));
      const all = Buffer.concat(chunks);
      const n = Math.floor(all.length / (W * H));
      resolve(Array.from({ length: n }, (_, i) =>
        new Uint8Array(all.subarray(i * W * H, (i + 1) * W * H))));
    });
  });
}

/** Mean absolute difference of two thumbnails, 0 to 1. */
export function distance(a: Uint8Array, b: Uint8Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
  return s / (a.length * 255);
}

const median = (v: number[]): number => {
  const s = [...v].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)] ?? 0;
};

/** Jumps in a series of thumbnails. `factor` is how many times the
 * run of the shot (its median step) both steps must exceed. */
export function findJumps(
  frames: Uint8Array[], fps: number, factor = 6, floor = 0.012,
): Jump[] {
  const step = frames.slice(1).map((f, i) =>
    distance(frames[i] as Uint8Array, f));
  const gate = Math.max(floor, factor * median(step));
  const out: Jump[] = [];
  for (let i = 1; i < frames.length - 1; i++) {
    const before = step[i - 1] as number;
    const after = step[i] as number;
    const across = distance(frames[i - 1] as Uint8Array,
      frames[i + 1] as Uint8Array);
    if (before > gate && after > gate && across < 0.5 * Math.min(before,
      after)) {
      out.push({ frame: i, seconds: i / fps, before, after });
    }
  }
  return out;
}

export async function scanJumps(file: string, fps: number): Promise<Jump[]> {
  return findJumps(await thumbs(file), fps);
}
