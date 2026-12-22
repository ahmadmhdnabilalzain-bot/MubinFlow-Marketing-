// The designed sound of each thing seen. Its peak is at its first
// samples, so it lands on the frame the picture does it (a riser and the
// straight pass lead into theirs).
import { attackDecay } from '../../sound/dsp';
import type { Stereo } from '../../sound/wav';
import { clap, kick, noise, play, pluck, sweep, type Voice } from './synth';
import type { Cue, Sfx } from './cues';

/** C major pentatonic, so any two sounds agree. */
export const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66,
  1318.5];
const note = (i: number) => NOTES[((i % NOTES.length) + NOTES.length)
  % NOTES.length] ?? 523;

type Make = (out: Stereo, t: number, n: number) => void;

const v = (at: number, len: number, gain: number, pan = 0,
  seed = 11): Voice => ({ at, len, gain, pan, seed });

function thud(out: Stereo, t: number, gain: number): void {
  const s = sweep(190, 60, 0.03);
  play(out, v(t, 0.22, gain), (x) => s(x) * attackDecay(x, 0.001, 0.07));
}

function airy(out: Stereo, t: number, len: number, hz: number,
  gain: number, rise: boolean): void {
  const n = noise(31, 'bandpass', hz, 0.9);
  play(out, v(t, len, gain), (x) => n() * (rise ? (x / len) ** 2.4
    : attackDecay(x, 0.004, len / 3)));
}

const FX: Record<Sfx, Make> = {
  slam: (o, t, n) => { thud(o, t, 0.34); airy(o, t, 0.09, 2400, 0.16, false);
    pluck(o, v(t, 0.2, 0.08), note(n * 2), 0.05); },
  name: (o, t, n) => { thud(o, t, 0.3);
    pluck(o, v(t, 0.45, 0.34, n % 2 ? 0.4 : -0.4), note(n + 1), 0.13); },
  pop: (o, t, n) => { const s = sweep(320, 900 + n * 200, 0.02);
    play(o, v(t, 0.16, 0.3, n ? 0.5 : -0.5), (x) => s(x)
      * attackDecay(x, 0.002, 0.045)); },
  message: (o, t) => { thud(o, t, 0.45); pluck(o, v(t, 0.6, 0.42), 1318.5);
    pluck(o, v(t + 0.09, 0.6, 0.36), 1760, 0.18); },
  grab: (o, t) => { airy(o, t, 0.04, 3800, 0.55, false);
    pluck(o, v(t, 0.08, 0.2), 1500, 0.015); },
  hop: (o, t, n) => { airy(o, t - 0.16, 0.18, 900 + n * 240, 0.34, true);
    pluck(o, v(t, 0.14, 0.26, n % 2 ? 0.5 : -0.5), note(n), 0.035); },
  no: (o, t, n) => { const s = sweep(420 - n * 30, 190, 0.09);
    play(o, v(t, 0.22, 0.2, n % 2 ? 0.45 : -0.45), (x) => s(x)
      * attackDecay(x, 0.004, 0.08)); },
  turn: (o, t) => { airy(o, t, 0.5, 1300, 0.22, false);
    [0, 2, 4].forEach((k, i) => pluck(o, v(t + i * 0.09, 0.4, 0.16),
      note(k), 0.11)); },
  riser: (o, t) => { airy(o, t, 1.42, 3200, 0.5, true);
    const s = sweep(1400, 180, 1.1);
    play(o, v(t, 1.4, 0.14), (x) => s(1.4 - x) * (x / 1.4) ** 2); },
  hit: (o, t) => { kick(o, v(t, 0.6, 1)); const s = sweep(120, 38, 0.12);
    play(o, v(t, 1.2, 0.7), (x) => s(x) * attackDecay(x, 0.003, 0.38));
    airy(o, t, 0.7, 5200, 0.42, false); clap(o, v(t, 0.3, 0.5));
    [261.6, 329.6, 392, 523.25].forEach((hz) => pluck(o, v(t, 1.4, 0.17),
      hz, 0.5)); },
  pass: (o, t) => { airy(o, t, 0.72, 1700, 0.5, true);
    airy(o, t + 0.72, 0.25, 4200, 0.3, false); },
  answer: (o, t) => { pluck(o, v(t, 0.7, 0.4), 783.99, 0.16);
    pluck(o, v(t + 0.11, 0.8, 0.44), 1046.5, 0.24); },
  step: (o, t, n) => { pluck(o, v(t, 0.4, 0.34), note(n ? 5 : 3), 0.1);
    airy(o, t, 0.03, 4500, 0.3, false); },
  mark: (o, t) => [0, 2, 3, 5].forEach((k, i) => pluck(o, v(t + i * 0.05,
    1.3, 0.2), note(k), 0.45)),
  button: (o, t) => { thud(o, t, 0.3);
    pluck(o, v(t, 0.5, 0.34), 1046.5, 0.16); },
  wink: (o, t) => { pluck(o, v(t, 0.18, 0.3, 0.3), 1568, 0.04);
    pluck(o, v(t + 0.1, 0.3, 0.3, 0.3), 2093, 0.07); },
};

export const sound = (out: Stereo, c: Cue, fps: number): void =>
  FX[c.sfx](out, c.f / fps, c.n ?? 0);
