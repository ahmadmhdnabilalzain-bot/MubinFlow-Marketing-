// The voice: turns a design (a few notes and noise bursts) into one
// mono sound in the manner of a pack. Pure function of its arguments.
import { Biquad, attackDecay, fadeTail, glideHz } from './dsp';
import type { Pack } from './packs';
import { Rng, SAMPLE_RATE as SR } from './rng';

export interface Tone {
  k: 'tone';
  hz: number;
  /** Glide to this pitch over `span` seconds. */
  to?: number;
  span?: number;
  at: number;
  tau: number;
  gain: number;
  /** Rise time, seconds, when slower than the pack's attack. */
  swell?: number;
}

export interface Noise {
  k: 'noise';
  lo: number;
  /** Sweep the band from `lo` to `hi` across the layer. */
  hi?: number;
  q: number;
  at: number;
  tau: number;
  gain: number;
  swell?: number;
}

export type Layer = Tone | Noise;

export interface Design {
  /** Length of the file with a neutral pack, seconds. */
  len: number;
  /** Where the moment lands in the file, seconds. */
  sync: number;
  layers: Layer[];
}

const env = (t: number, l: Layer, p: Pack): number =>
  attackDecay(t - l.at * p.len, Math.max(p.attack, (l.swell ?? 0) * p.len),
    l.tau * p.tau);

function addTone(out: Float32Array, l: Tone, p: Pack): void {
  let ph = 0;
  const f0 = l.hz * p.pitch;
  const f1 = (l.to ?? l.hz) * p.pitch;
  const from = Math.floor(l.at * p.len * SR);
  for (let i = from; i < out.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * glideHz(t - l.at * p.len, f0, f1,
      l.span ?? 0.02)) / SR;
    let v = p.sub * Math.sin(ph / 2);
    p.harmonics.forEach((h, k) => { v += h * Math.sin((k + 1) * ph); });
    out[i] = (out[i] ?? 0) + l.gain * v * env(t, l, p);
  }
}

function addNoise(out: Float32Array, l: Noise, p: Pack, rng: Rng): void {
  const bp = new Biquad('bandpass', l.lo * p.pitch, l.q);
  const from = Math.floor(l.at * p.len * SR);
  const span = Math.max(1, Math.floor(l.tau * p.tau * 4 * SR));
  for (let i = from; i < out.length; i++) {
    const u = Math.min(1, (i - from) / span);
    if (i % 32 === 0 && l.hi !== undefined) {
      bp.set('bandpass', l.lo * p.pitch * (l.hi / l.lo) ** u, l.q);
    }
    out[i] = (out[i] ?? 0) + l.gain * p.noise * bp.process(rng.noise())
      * env(i / SR, l, p);
  }
}

/** The design in the manner of the pack: mono, peak 1 before any
 * level is set. Its length is the design's length times the pack's. */
export function voice(d: Design, p: Pack, rng: Rng): Float32Array {
  const out = new Float32Array(Math.round(d.len * p.len * SR));
  for (const l of d.layers) {
    if (l.k === 'tone') addTone(out, l, p); else addNoise(out, l, p, rng);
  }
  let peak = 1e-9;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const lp = new Biquad('lowpass', p.lowpass, 0.7);
  const dn = p.drive > 1 ? Math.tanh(p.drive) : 1;
  for (let i = 0; i < out.length; i++) {
    const x = (out[i] ?? 0) / peak;
    out[i] = lp.process(p.drive > 1 ? Math.tanh(p.drive * x) / dn : x);
  }
  fadeTail(out, Math.round(out.length * 0.2));
  return out;
}
