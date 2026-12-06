// Cues: one recipe, a seed, a length in frames, panning and a short
// reverb, rendered to 48 kHz stereo float samples. The same seed gives
// the same samples (see rng.ts).
import { clamp, dbToGain, peakOf } from './dsp';
import { CUE_TYPES, PEAK_SHARE, RECIPES, type CueType } from './recipes';
import { reverbWet } from './reverb';
import { Rng, SAMPLE_RATE, subSeed } from './rng';
import type { Stereo } from './wav';

export { CUE_TYPES, type CueType };

/** Nominal peak of a rendered cue before its own gain, in dBFS. */
export const NOMINAL_PEAK_DB = -3;
export const RT60 = 0.22;
export const TAIL_SECONDS = 0.22;

/** Frames each type may span: the specification allows 4 to 60. */
export const LENGTH_LIMITS: Record<CueType, [number, number]> = {
  whoosh: [8, 60], hit: [6, 30], tick: [4, 8], pop: [4, 12],
  riser: [12, 60], sub: [15, 60], click: [4, 6],
};

/** Default level under the voice, in dB (specification, then ours). */
export const DEFAULT_LEVEL_DB: Record<CueType, number> = {
  whoosh: -18, hit: -8, tick: -20, pop: -12, riser: -16, sub: -14,
  click: -18,
};

export interface CueSpec {
  type: CueType;
  frames: number;
  fps?: number;
  seed?: number;
  /** 0 to 1: pan sweep and reverb. 0 is dry and centred. */
  width?: number;
  /** Gain after rendering, 0 or below, in dB. */
  gainDb?: number;
}

export const samplesPerFrame = (fps: number): number => SAMPLE_RATE / fps;

/** Frames from the start of the cue to its designed peak. */
export function peakFrame(type: CueType, frames: number): number {
  return PEAK_SHARE[type] * frames;
}

export function cueLength(frames: number, fps: number): number {
  return Math.round(frames * samplesPerFrame(fps));
}

function pan(mono: Float32Array, amount: number): [Float32Array, Float32Array] {
  const l = new Float32Array(mono.length);
  const r = new Float32Array(mono.length);
  for (let i = 0; i < mono.length; i++) {
    const p = 0.6 * amount * (2 * (i / mono.length) - 1);
    const a = (p + 1) * (Math.PI / 4);
    l[i] = (mono[i] ?? 0) * Math.cos(a) * Math.SQRT2;
    r[i] = (mono[i] ?? 0) * Math.sin(a) * Math.SQRT2;
  }
  return [l, r];
}

function withTail(src: Float32Array, extra: number): Float32Array {
  const o = new Float32Array(src.length + extra);
  o.set(src);
  return o;
}

export function renderCue(spec: CueSpec): Stereo {
  const fps = spec.fps ?? 30;
  const [lo, hi] = LENGTH_LIMITS[spec.type];
  const frames = clamp(spec.frames, lo, hi);
  const width = clamp(spec.width ?? 0, 0, 1);
  const rng = new Rng(subSeed(spec.seed ?? 1, spec.type));
  const dry = RECIPES[spec.type](cueLength(frames, fps), rng);
  const tail = width > 0 ? Math.round(TAIL_SECONDS * SAMPLE_RATE) : 0;
  let [l, r] = pan(withTail(dry, tail), width);
  if (width > 0) {
    const [wl, wr] = reverbWet(dry, RT60, tail);
    const mix = 0.2 * width;
    l = l.map((v, i) => v + mix * (wl[i] ?? 0));
    r = r.map((v, i) => v + mix * (wr[i] ?? 0));
  }
  const peak = Math.max(peakOf(l), peakOf(r), 1e-9);
  const g = dbToGain(NOMINAL_PEAK_DB + Math.min(0, spec.gainDb ?? 0)) / peak;
  return { sampleRate: SAMPLE_RATE, left: l.map((v) => v * g),
    right: r.map((v) => v * g) };
}
