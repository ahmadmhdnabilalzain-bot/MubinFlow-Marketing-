// The score: a sparse, quirky groove while they are strangers, one that
// runs away as the question is passed about, a held breath, then a full
// drop on the lock and a resolved end. 120 beats a minute, four to a
// bar, so every bar line is a frame the picture moves on.
import { gainToDb } from '../../sound/dsp';
import type { Stereo } from '../../sound/wav';
import { actsOf, totalFrames, type Act, type ActName, type Direction }
  from './types';
import { cuesOf, dropFrame } from './cues';
import { sound } from './fx';
import { bus, clap, hat, kick, pad, pluck } from './synth';

const BEAT_S = 0.5;
/** Roots of each bar, in Hz: A minor while apart, C major joined. */
const APART = [110, 110, 87.31, 98];
const WHOLE = [130.81, 174.61, 196, 130.81];
const MOTIF = [440, 523.25, 392, 659.25, 440, 587.33];

type Bar = (o: Stereo, t: number, i: number, root: number) => void;

const meet: Bar = (o, t, i, root) => {
  if (i % 2 === 0) kick(o, { at: t, len: 0.3, gain: 0.55 });
  if (i % 2 === 1) hat(o, { at: t + 0.25, len: 0.1, gain: 0.18, seed: i });
  if (i % 4 === 0) pad(o, { at: t, len: 1.8, gain: 0.1 }, root, 420);
  pluck(o, { at: t + (i % 2 ? 0.25 : 0), len: 0.3, gain: 0.11, pan: i % 2
    ? 0.4 : -0.4 }, MOTIF[i % MOTIF.length] ?? 440, 0.07);
};

const carry: Bar = (o, t, i, root) => {
  kick(o, { at: t, len: 0.25, gain: 0.55 });
  const split = i < 6 ? 2 : 4;
  for (let k = 0; k < split; k++) {
    hat(o, { at: t + (k * BEAT_S) / split, len: 0.08, gain: 0.14 + i * 0.012,
      seed: i * 7 + k });
    pad(o, { at: t + (k * BEAT_S) / split, len: 0.18, gain: 0.12 },
      root * (k % 2 ? 2 : 1), 500 + i * 130, 0.004, 0.07);
    pluck(o, { at: t + (k * BEAT_S) / split, len: 0.12, gain: 0.05 + i
      * 0.006 }, 440 * 2 ** (((i * split + k) % 12) / 12), 0.03);
  }
};

/** Before the drop: only a low note and the clock of the hats. */
const breath: Bar = (o, t, i, root) => {
  pad(o, { at: t, len: 0.55, gain: 0.09 }, root, 300 + i * 260, 0.08, 1);
  if (i > 3) for (let k = 0; k < 4; k++) hat(o, { at: t + k * 0.125,
    len: 0.06, gain: 0.04 + k * 0.02, seed: i + k });
};

const groove: Bar = (o, t, i, root) => {
  kick(o, { at: t, len: 0.35, gain: 0.72 });
  if (i % 2) clap(o, { at: t, len: 0.25, gain: 0.26, seed: i });
  hat(o, { at: t + 0.25, len: 0.12, gain: 0.2, seed: i });
  pad(o, { at: t + 0.25, len: 0.24, gain: 0.2 }, root / 2, 520, 0.006, 0.12);
  [1, 1.26, 1.5].forEach((r, k) => pluck(o, { at: t + 0.25, len: 0.3,
    gain: 0.06, pan: (k - 1) * 0.6 }, root * 2 * r, 0.09));
  pluck(o, { at: t, len: 0.4, gain: 0.09 }, root * [4, 5, 6, 8][i % 4]!,
    0.12);
};

const PARTS: Record<ActName, Bar> = { meet, carry, join: breath,
  cross: groove, close: groove };

function music(o: Stereo, d: Direction, fps: number): void {
  const drop = dropFrame(d) / fps;
  const end = totalFrames(d) / fps;
  const beats = Math.floor(end / BEAT_S);
  for (let b = 0; b < beats; b++) {
    const t = b * BEAT_S;
    const act = actsOf(d).filter((a: Act) => a.from / fps <= t + 1e-6).at(-1)!;
    const i = b - Math.round(act.from / fps / BEAT_S);
    const after = t >= drop - 1e-6;
    const roots = after ? WHOLE : APART;
    const root = roots[Math.floor(b / 4) % 4]!;
    if (after && act.name === 'join') groove(o, t, i, root);
    else if (t < end - 1) PARTS[act.name](o, t, i, root);
  }
  [130.81, 164.81, 196, 261.6].forEach((hz) => pad(o, { at: end - 1, len: 1,
    gain: 0.12 }, hz, 1100, 0.01, 0.45));
  kick(o, { at: end - 1, len: 0.5, gain: 0.6 });
}

/** The music steps back for a moment so each landing is heard. */
function duck(o: Stereo, at: number[]): void {
  const long = Math.round(0.14 * o.sampleRate);
  const lead = Math.round(0.012 * o.sampleRate);
  for (const t of at) {
    const from = Math.round(t * o.sampleRate) - lead;
    for (let i = Math.max(0, from); i < from + lead + long; i++) {
      const down = i < from + lead ? (i - from) / lead
        : 1 - ((i - from - lead) / long) ** 2;
      for (const ch of [o.left, o.right]) {
        if (i < ch.length) ch[i] = (ch[i] ?? 0) * (1 - 0.68 * down);
      }
    }
  }
}

/** Holds peaks softly under full scale, then fades the very ends. */
function master(o: Stereo, fps: number): void {
  const n = o.left.length;
  const fadeIn = Math.round((1 / fps / 4) * o.sampleRate);
  const fadeOut = Math.round(0.25 * o.sampleRate);
  for (const ch of [o.left, o.right]) {
    for (let i = 0; i < n; i++) {
      const edge = Math.min(1, i / fadeIn, (n - 1 - i) / fadeOut);
      // softly driven: less crest, so loudness sits under the peak limit
      ch[i] = Math.tanh((ch[i] ?? 0) * 1.7) * 0.7 * edge;
    }
  }
}

/** The film's whole sound: music and the designed hits. */
export function score(d: Direction, fps = 30): Stereo {
  const out = bus(totalFrames(d) / fps);
  music(out, d, fps);
  duck(out, cuesOf(d).filter((c) => c.sfx === 'slam' || c.sfx === 'button')
    .map((c) => c.f / fps));
  for (const c of cuesOf(d)) sound(out, c, fps);
  master(out, fps);
  return out;
}

export const peakDb = (s: Stereo): number => gainToDb(s.left.reduce(
  (m, v, i) => Math.max(m, Math.abs(v), Math.abs(s.right[i] ?? 0)), 0));
