// Decodes a clip to float rasters, one at a time, through FFmpeg.
import { spawn } from 'node:child_process';
import {
  marketingFromRgba8, type MarketingRaster,
} from '@payroll/marketing-image-effects';
import { VideoFxError } from './tool';
import { ffLimit } from '../../../tools/lib/ff-limit.mjs';

export interface DecodeOptions {
  width: number;
  height: number;
  fps?: number;
  /** Stop after this many frames. */
  limit?: number;
  ffmpeg?: string;
}

/** Even sizes only: H.264 in 4:2:0 cannot hold an odd edge. */
export function fitEven(w: number, h: number, maxWidth: number):
  { width: number; height: number } {
  const k = w > maxWidth ? maxWidth / w : 1;
  const even = (v: number): number => Math.max(2, 2 * Math.round(v * k / 2));
  return { width: even(w), height: even(h) };
}

export async function* decodeFrames(file: string, o: DecodeOptions):
  AsyncGenerator<MarketingRaster> {
  const vf = [`scale=${o.width}:${o.height}`];
  if (o.fps) vf.unshift(`fps=${o.fps}`);
  const args = ['-v', 'error', '-i', file, '-vf', vf.join(','),
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'];
  const p = spawn(o.ffmpeg ?? 'ffmpeg', args, {
    stdio: ['ignore', 'pipe', 'pipe'], ...ffLimit('ffmpeg', args) });
  let err = '';
  p.stderr.on('data', (d) => { err += String(d); });
  // A program that cannot start is an error to report, not a crash.
  const ended = new Promise<number>((res) => {
    p.on('close', (c) => res(c ?? 1));
    p.on('error', (e) => { err += e.message; res(1); });
  });
  const size = o.width * o.height * 4;
  let buf = Buffer.alloc(0), n = 0;
  try {
    for await (const chunk of p.stdout) {
      buf = Buffer.concat([buf, chunk as Buffer]);
      while (buf.length >= size && (o.limit === undefined || n < o.limit)) {
        yield marketingFromRgba8(o.width, o.height, buf.subarray(0, size));
        buf = buf.subarray(size);
        n++;
      }
      if (o.limit !== undefined && n >= o.limit) break;
    }
    // Read to the end: a clip cut short by a fault is not a whole clip.
    if ((o.limit === undefined || n < o.limit) && (await ended) !== 0) {
      throw new VideoFxError(`ffmpeg could not decode: ${err.slice(-200)}`);
    }
  } finally {
    p.kill();
  }
  if (n === 0) throw new VideoFxError(`no frames decoded: ${err.slice(-200)}`);
}
