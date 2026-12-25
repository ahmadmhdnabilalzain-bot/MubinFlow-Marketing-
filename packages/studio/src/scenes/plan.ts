// What each mode promises: size, rate, blur, encoder settings.
import { CLASSES } from '../../../../tools/lib/frame-rate.mjs';
import type { CaptureSpec } from './capture';
import type { EncodeSpec } from './encode';
import type { SceneMode, SceneOptions, VideoSpec } from './types';

export interface Plan {
  scale: number;
  fps: number;
  frames: number;
  capture: CaptureSpec;
  encode: EncodeSpec;
}

/** The rates a final may be written at; 24 is the cinematic film's. */
export const isFinalFps = (n: number | undefined): n is 24 | 30 | 60 =>
  n === CLASSES.cinematic.deliver || n === 30 || n === 60;

/** Frame rate: draft is 30; final is the asked 24, 30 or 60, else the
 * page's own rate when that is one of them, else 30. */
export function fpsFor(mode: SceneMode, o: SceneOptions, v: VideoSpec)
  : number {
  if (mode !== 'final') return 30;
  if (isFinalFps(o.fps)) return o.fps;
  return isFinalFps(v.fps) ? v.fps : 30;
}

export const scaleFor = (mode: SceneMode): number =>
  (mode === 'draft' ? 0.5 : 1);

export function planFor(
  o: SceneOptions, v: VideoSpec, deadline: number,
): Plan {
  const fps = fpsFor(o.mode, o, v);
  const final = o.mode === 'final';
  const asked = o.samples ?? 4;
  const samples = !final ? 1 : asked === 'auto' ? 'auto'
    : Math.max(1, Math.round(asked));
  return { scale: scaleFor(o.mode), fps,
    frames: Math.max(1, Math.round(v.duration * fps)),
    capture: { fps, samples, maxSamples: o.maxSamples ?? 24,
      shutter: o.shutter ?? 0.5, seconds: v.duration, deadline },
    encode: { fps, chunkFrames: o.chunkFrames ?? 600,
      crf: final ? 16 : 22, preset: final ? 'medium' : 'veryfast' } };
}

/** Times for stills: the asked ones, or six spread over the film. */
export function stillTimes(o: SceneOptions, v: VideoSpec): number[] {
  const ask = o.times?.length ? o.times
    : Array.from({ length: 6 }, (_, i) => (v.duration * i) / 5);
  return ask.map((t) => Math.min(v.duration, Math.max(0, t)));
}

/** Moments at which text is checked against the canvas edge. */
export function inkTimes(v: VideoSpec, extra: readonly number[]): number[] {
  const step = Math.max(0.1, v.duration / 100);
  const grid: number[] = [];
  for (let t = 0; t < v.duration; t += step) grid.push(t);
  return [...new Set([...grid, v.duration, ...extra])].sort((a, b) => a - b);
}
