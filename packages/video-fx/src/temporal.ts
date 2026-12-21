// The moves that need the frames before this one: a slit scan through
// time, a motion trail, tape ghosting and a shutter blur.
import {
  marketingRaster, type MarketingRaster,
} from '@payroll/marketing-image-effects';
import type { FrameHistory } from './history';

const lum = (d: Float32Array, i: number): number =>
  0.2126 * (d[i] ?? 0) + 0.7152 * (d[i + 1] ?? 0) + 0.0722 * (d[i + 2] ?? 0);

export interface SlitOptions {
  /** Each column (or row) looks this many frames further back. */
  frames: number;
  axis: 'columns' | 'rows';
}

/** Slit scan through time: one end of the picture is now, the other
 * end is `frames` ago, and a mover is smeared into a ribbon. */
export function slitScanTime(h: FrameHistory, o: SlitOptions):
  MarketingRaster {
  const now = h.get(0);
  const { width: w, height: ht } = now;
  const out = marketingRaster(w, ht);
  const cols = o.axis === 'columns';
  const span = (cols ? w : ht) - 1 || 1;
  for (let y = 0; y < ht; y++) {
    for (let x = 0; x < w; x++) {
      const back = Math.round(((cols ? x : y) / span) * (o.frames - 1));
      const i = (y * w + x) * 4;
      const src = h.get(back).data;
      for (let k = 0; k < 4; k++) out.data[i + k] = src[i + k] ?? 0;
    }
  }
  return out;
}

export interface TraceOptions {
  decay: number;
  gain: number;
  tint: readonly [number, number, number];
}

/** A motion trail: what changed since the last frame glows and fades
 * over the picture. `trail` carries the glow from frame to frame. */
export function motionTrace(now: MarketingRaster, before: MarketingRaster,
  trail: Float32Array, o: TraceOptions): MarketingRaster {
  const out = marketingRaster(now.width, now.height);
  for (let p = 0; p < trail.length; p++) {
    const i = p * 4;
    const moved = Math.abs(lum(now.data, i) - lum(before.data, i));
    trail[p] = Math.max((trail[p] ?? 0) * o.decay, moved);
    const k = Math.min(1, (trail[p] ?? 0) * o.gain);
    for (let c = 0; c < 3; c++) {
      const base = now.data[i + c] ?? 0;
      out.data[i + c] = base + ((o.tint[c] ?? 0) - base) * k;
    }
    out.data[i + 3] = now.data[i + 3] ?? 1;
  }
  return out;
}

/** Tape ghosting: part of the last frame's output stays, smeared
 * sideways, as a worn tape holds on to the picture before. */
export function tapeGhost(now: MarketingRaster, last: MarketingRaster,
  amount: number, drift: number): MarketingRaster {
  const { width: w, height: ht } = now;
  const out = marketingRaster(w, ht);
  for (let y = 0; y < ht; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const j = (y * w + Math.max(0, x - drift)) * 4;
      for (let c = 0; c < 3; c++) {
        const a = now.data[i + c] ?? 0, b = last.data[j + c] ?? 0;
        out.data[i + c] = a + (b - a) * amount;
      }
      out.data[i + 3] = now.data[i + 3] ?? 1;
    }
  }
  return out;
}

/** Motion blur: the frame blended with the `frames` before it, newest
 * heaviest, as a camera shutter held open would. A still picture comes
 * out unchanged, because the blend of equal frames is the frame. */
export function shutterBlur(h: FrameHistory, frames: number):
  MarketingRaster {
  const n = Math.max(1, Math.min(Math.round(frames), h.size));
  const now = h.get(0);
  const out = marketingRaster(now.width, now.height);
  let total = 0;
  for (let k = 0; k < n; k++) {
    const w = n - k;
    total += w;
    const src = h.get(k).data;
    for (let i = 0; i < out.data.length; i++) {
      out.data[i] = (out.data[i] ?? 0) + (src[i] ?? 0) * w;
    }
  }
  for (let i = 0; i < out.data.length; i++) {
    out.data[i] = (out.data[i] ?? 0) / total;
  }
  return out;
}
