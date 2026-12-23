// Encodes float rasters to an H.264 MP4 through FFmpeg.
import { rgbTo709 } from '../../../tools/lib/rec709.mjs';
import { type ChildProcess, spawn } from 'node:child_process';
import {
  marketingToRgba8, type MarketingRaster,
} from '@payroll/marketing-image-effects';
import { VideoFxError } from './tool';
import { ffLimit } from '../../../tools/lib/ff-limit.mjs';

export interface EncodeOptions {
  width: number;
  height: number;
  fps: number;
  crf?: number;
  ffmpeg?: string;
  /** The film's length where it is known; it sets the time limit. */
  seconds?: number;
}

export class VideoEncoder {
  private readonly p: ChildProcess;
  private readonly done: Promise<number>;
  private err = '';
  frames = 0;

  constructor(readonly file: string, private readonly o: EncodeOptions) {
    this.p = spawn(o.ffmpeg ?? 'ffmpeg', ['-v', 'error', '-y',
      '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${o.width}x${o.height}`,
      '-r', String(o.fps), '-i', '-', '-vf', rgbTo709(), '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p', '-crf', String(o.crf ?? 18),
      '-movflags', '+faststart', file], { stdio: ['pipe', 'ignore', 'pipe'],
      ...ffLimit('ffmpeg', [], o.seconds) });
    this.p.stderr?.on('data', (d) => { this.err += String(d); });
    this.p.stdin?.on('error', () => undefined);
    this.done = new Promise((res) => {
      this.p.on('close', (c) => res(c ?? 1));
      this.p.on('error', () => res(1));
    });
  }

  async write(r: MarketingRaster): Promise<void> {
    if (r.width !== this.o.width || r.height !== this.o.height) {
      throw new VideoFxError('a frame is not the size of the clip');
    }
    const ok = this.p.stdin?.write(Buffer.from(marketingToRgba8(r).buffer));
    this.frames++;
    if (ok) return;
    // An encoder that has died never drains: wait for either.
    const drained = new Promise<true>((res) =>
      this.p.stdin?.once('drain', () => res(true)));
    if (await Promise.race([drained, this.done.then(() => false)])) return;
    throw new VideoFxError('ffmpeg could not encode: '
      + this.err.slice(-300));
  }

  /** Stops the encoder after a fault elsewhere. */
  async abort(): Promise<void> {
    this.p.kill();
    await this.done;
  }

  async close(): Promise<void> {
    this.p.stdin?.end();
    if ((await this.done) !== 0) {
      throw new VideoFxError('ffmpeg could not encode: '
        + this.err.slice(-300));
    }
  }
}
