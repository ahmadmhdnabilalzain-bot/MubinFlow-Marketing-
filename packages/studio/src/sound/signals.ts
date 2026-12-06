// Signals made here: a generated bed (pad and pulse, three moods) for
// test pieces, a voice-like signal and a click track for the tests.
// None of them is recorded or copied from anywhere.
import { Biquad, clamp, dbToGain, sinSq } from './dsp';
import { Rng, SAMPLE_RATE as SR, subSeed } from './rng';
import type { Stereo } from './wav';

export type Mood = 'calm' | 'warm' | 'bright';

interface MoodSpec {
  /** Chord above the root, in semitones. */
  chord: number[];
  /** Pad low-pass in Hz. */
  tone: number;
  /** Pulse level in dB under the pad, and its decay in seconds. */
  pulseDb: number; pulseDecay: number;
}

export const MOODS: Record<Mood, MoodSpec> = {
  calm: { chord: [0, 7, 12, 16], tone: 900, pulseDb: -24,
    pulseDecay: 0.25 },
  warm: { chord: [0, 3, 7, 10, 14], tone: 1500, pulseDb: -18,
    pulseDecay: 0.18 },
  bright: { chord: [0, 4, 7, 11, 14], tone: 3200, pulseDb: -14,
    pulseDecay: 0.1 },
};

export interface BedSpec {
  mood: Mood;
  /** Root note as MIDI number (45 is A2). */
  root?: number;
  bpm: number;
  seconds: number;
  seed?: number;
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** A pad (detuned saws, low-passed, slow swell) and a soft pulse. */
export function renderBed(spec: BedSpec): Stereo {
  const m = MOODS[spec.mood];
  const n = Math.round(spec.seconds * SR);
  const rng = new Rng(subSeed(spec.seed ?? 1, 'bed'));
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const root = spec.root ?? 45;
  const voices = m.chord.map((c, k) => ({ f: hz(root + c),
    d: 1 + 0.0035 * (k % 2 ? 1 : -1), ph: rng.next(), ph2: rng.next() }));
  const lpL = new Biquad('lowpass', m.tone, 0.7);
  const lpR = new Biquad('lowpass', m.tone, 0.7);
  for (let i = 0; i < n; i++) {
    let a = 0;
    let b = 0;
    for (const v of voices) {
      v.ph = (v.ph + (v.f * v.d) / SR) % 1;
      v.ph2 = (v.ph2 + (v.f / v.d) / SR) % 1;
      a += 2 * v.ph - 1;
      b += 2 * v.ph2 - 1;
    }
    const swell = 0.6 + 0.4 * sinSq(((i / SR) % 8) / 8);
    L[i] = lpL.process(a) * swell * 0.12;
    R[i] = lpR.process(b) * swell * 0.12;
  }
  addPulse(L, R, spec.bpm, m);
  return { sampleRate: SR, left: L, right: R };
}

function addPulse(L: Float32Array, R: Float32Array, bpm: number,
  m: MoodSpec): void {
  const step = (60 / bpm) * SR;
  const len = Math.round(0.4 * SR);
  const g = dbToGain(m.pulseDb) * 0.5;
  for (let b = 0; b * step < L.length; b++) {
    const s = Math.round(b * step);
    for (let k = 0; k < len && s + k < L.length; k++) {
      const t = k / SR;
      const v = g * Math.sin(2 * Math.PI * 62 * t)
        * Math.exp(-t / m.pulseDecay) * Math.min(1, t / 0.004);
      L[s + k] = (L[s + k] ?? 0) + v;
      R[s + k] = (R[s + k] ?? 0) + v;
    }
  }
}

/** A speech-like signal: buzz through three formants, syllables at
 * about 4 Hz inside each window, silence between windows. */
export function renderVoiceLike(seconds: number,
  windows: { from: number; to: number }[], seed = 1): Float32Array {
  const n = Math.round(seconds * SR);
  const out = new Float32Array(n);
  const rng = new Rng(subSeed(seed, 'voice'));
  const form = [[700, 5], [1220, 6], [2600, 8]].map(
    ([f, q]) => new Biquad('bandpass', f as number, q as number));
  const gains = [1, 0.7, 0.35];
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const w = windows.find((x) => t >= x.from && t < x.to);
    const f0 = 118 + 14 * Math.sin(2 * Math.PI * 0.7 * t);
    ph = (ph + f0 / SR) % 1;
    const src = (2 * ph - 1) + 0.03 * rng.noise();
    let y = 0;
    form.forEach((f, k) => { y += (gains[k] as number) * f.process(src); });
    const syl = 0.55 + 0.45 * Math.sin(2 * Math.PI * 4 * t) ** 2;
    out[i] = w ? y * syl * clamp((t - w.from) * 40, 0, 1)
      * clamp((w.to - t) * 40, 0, 1) : 0;
  }
  return out;
}

/** A click per beat at exact times: a 1.5 kHz burst, 12 ms long. */
export function renderClickTrack(bpm: number, seconds: number,
  offset = 0): Float32Array {
  const out = new Float32Array(Math.round(seconds * SR));
  const period = 60 / bpm;
  for (let b = 0; offset + b * period < seconds - 0.05; b++) {
    const s0 = Math.round((offset + b * period) * SR);
    for (let k = 0; k < 0.012 * SR; k++) {
      const t = k / SR;
      if (s0 + k < out.length) {
        out[s0 + k] = 0.8 * Math.sin(2 * Math.PI * 1500 * t)
          * Math.exp(-t / 0.003);
      }
    }
  }
  return out;
}
