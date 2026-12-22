// The small instruments of the film's score: each writes into a stereo
// bus from a given time. Seeded noise, so the same film sounds the same.
import { Biquad, attackDecay, glideHz } from '../../sound/dsp';
import { Rng, SAMPLE_RATE } from '../../sound/rng';
import type { Stereo } from '../../sound/wav';

export interface Voice { at: number; len: number; gain?: number;
  pan?: number; seed?: number }

export const bus = (seconds: number): Stereo => {
  const n = Math.round(seconds * SAMPLE_RATE);
  return { sampleRate: SAMPLE_RATE, left: new Float32Array(n),
    right: new Float32Array(n) };
};

/** Adds sample(t) for the voice's length, panned, with no click. */
export function play(out: Stereo, v: Voice,
  sample: (t: number) => number): void {
  const from = Math.round(v.at * SAMPLE_RATE);
  const n = Math.round(v.len * SAMPLE_RATE);
  const pan = v.pan ?? 0;
  const l = (v.gain ?? 1) * Math.min(1, 1 - pan);
  const r = (v.gain ?? 1) * Math.min(1, 1 + pan);
  const edge = Math.round(0.003 * SAMPLE_RATE);
  for (let i = 0; i < n; i++) {
    const at = from + i;
    if (at < 0 || at >= out.left.length) continue;
    const x = sample(i / SAMPLE_RATE) * Math.min(1, i / edge,
      (n - i) / edge);
    out.left[at] = (out.left[at] ?? 0) + x * l;
    out.right[at] = (out.right[at] ?? 0) + x * r;
  }
}

const TAU = Math.PI * 2;
/** A sine that glides from f0 to f1, its phase kept whole. */
export function sweep(f0: number, f1: number, span: number) {
  let phase = 0;
  return (t: number): number => {
    phase += (TAU * glideHz(t, f0, f1, span)) / SAMPLE_RATE;
    return Math.sin(phase);
  };
}

export function noise(seed: number, kind: 'lowpass' | 'highpass'
  | 'bandpass', hz: number, q = 0.8) {
  const rng = new Rng(seed);
  const f = new Biquad(kind, hz, q);
  return (): number => f.process(rng.noise());
}

export function kick(out: Stereo, v: Voice): void {
  const s = sweep(150, 46, 0.035);
  play(out, v, (t) => s(t) * attackDecay(t, 0.002, 0.11));
}

export function clap(out: Stereo, v: Voice): void {
  const n = noise(v.seed ?? 5, 'bandpass', 1500, 1.1);
  play(out, v, (t) => n() * (attackDecay(t, 0.001, 0.07)
    + attackDecay(t - 0.012, 0.001, 0.05)) * 1.6);
}

export function hat(out: Stereo, v: Voice): void {
  const n = noise(v.seed ?? 9, 'highpass', 7800);
  play(out, v, (t) => n() * attackDecay(t, 0.001, 0.022));
}

/** A round plucked note: two partials, quick to speak. */
export function pluck(out: Stereo, v: Voice, hz: number,
  tau = 0.13): void {
  play(out, v, (t) => (Math.sin(TAU * hz * t) + 0.35 * Math.sin(TAU * hz * 2
    * t) * Math.exp(-t * 16)) * attackDecay(t, 0.003, tau));
}

/** A soft saw through a low filter: the bass and the chords. */
export function pad(out: Stereo, v: Voice, hz: number, cut: number,
  attack = 0.01, tau = 0.4): void {
  const f = new Biquad('lowpass', cut, 0.8);
  play(out, v, (t) => {
    const saw = (2 * ((t * hz) % 1) - 1 + 2 * ((t * hz * 1.006) % 1) - 1) / 2;
    return f.process(saw) * attackDecay(t, attack, tau);
  });
}
