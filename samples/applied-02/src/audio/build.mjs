// Designs the sound in code: bed, accents, ambience. Writes stems + cues.
import fs from 'node:fs';
import path from 'node:path';
import {
  EVENTS,
  N,
  SR,
  DUR,
  FPS,
  mono,
  note,
  noiseBurst,
  riser,
  lowpass,
  highpass,
  rng,
  toWav,
  db,
  fr,
} from './dsp.mjs';

const out = process.argv[2] ?? 'work/audio';
fs.mkdirSync(out, { recursive: true });
const SEED = 20261206;
const BEAT = 60 / 120; // 120 bpm: 15 frames at 30 fps
const CUES = [];
const cue = (id, frame, event, sound, len, level, layer) =>
  CUES.push({
    id,
    frame,
    tc: (frame / FPS).toFixed(3),
    event,
    sound,
    lengthFrames: len,
    levelDbVsBed: level,
    layer,
  });

// Chords per bar (2 bars each), A minor feel: Am, F, C, G.
const CH = [
  [110, 164.8, 220, 261.6],
  [87.3, 130.8, 174.6, 261.6],
  [130.8, 196, 261.6, 329.6],
  [98, 146.8, 196, 293.7],
];
const PENT = [440, 523.3, 587.3, 659.3, 784, 880];

function bed() {
  const o = mono();
  const r = rng(SEED);
  const bars = Math.ceil(DUR / (BEAT * 4));
  for (let b = 0; b < bars; b++) {
    const ch = CH[Math.floor(b / 2) % 4];
    const t0 = b * BEAT * 4;
    ch.forEach((hz, i) => {
      note(o, t0, hz * 1.003, BEAT * 4.2, 0.07, 'saw', 0.25, 0.4);
      note(o, t0, hz * 0.997, BEAT * 4.2, 0.07, 'saw', 0.25, 0.4);
      void i;
    });
  }
  lowpass(o, 900);
  const pl = mono();
  for (let s = 0; s < DUR / (BEAT / 2); s++) {
    const t = (s * BEAT) / 2;
    if (t < 0.0) continue;
    const bar = Math.floor(t / (BEAT * 4));
    const ch = CH[Math.floor(bar / 2) % 4];
    const hz = s % 4 === 0 ? ch[3] * 2 : PENT[Math.floor(r() * 6)];
    const dens = t < 2.5 ? 0.5 : 1;
    if (r() < dens) note(pl, t, hz, 0.4, 0.09, 'tri', 0.003, 9);
  }
  lowpass(pl, 5000);
  for (let b = 0; b < DUR / BEAT; b++) {
    if (b * BEAT >= 2.5) note(pl, b * BEAT, 55, 0.3, 0.32, 'sine', 0.006, 11);
  }
  for (let i = 0; i < N; i++) o[i] += pl[i];
  return o;
}

function accents() {
  const o = mono();
  const r = rng(SEED + 1);
  // Sonic asset: a two-note crack at the roast-date reveal (frame 75).
  const t = 75 / FPS;
  note(o, t, 659.3, 0.18, 0.5, 'tri', 0.001, 16);
  note(o, t + 0.07, 987.8, 0.3, 0.5, 'tri', 0.001, 12);
  noiseBurst(o, t, 0.12, 0.5, r, 40);
  cue(
    'A1',
    75,
    'stamp lands: two-note crack',
    'E5 659 Hz then B5 988 Hz',
    9,
    4.5,
    'accent',
  );
  [126, 150, 171, 193].forEach((f, i) => {
    note(o, f / FPS, 1200 + i * 150, 0.12, 0.72, 'sine', 0.002, 22);
    cue(
      `A${2 + i}`,
      f,
      `day ${2 + i} ticks`,
      `${1200 + i * 150} Hz tick`,
      2,
      3.5,
      'accent',
    );
  });
  note(o, 228 / FPS, 90, 0.3, 0.7, 'sine', 0.003, 14);
  noiseBurst(o, 228 / FPS, 0.06, 0.2, r, 70);
  cue('A6', 228, 'bag lands on the step', '90 Hz thump', 9, 4, 'accent');
  note(o, 315 / FPS, 1318.5, 1.4, 0.24, 'sine', 0.002, 3.2);
  note(o, 315 / FPS, 1975.5, 1.2, 0.16, 'sine', 0.002, 3.8);
  cue('A7', 315, 'lockup chime', 'E6 1319 Hz + B6 1976 Hz', 42, 3.5, 'accent');
  [
    [75, 'cut to day 1'],
    [150, 'cut to day 2'],
    [225, 'cut to door'],
    [315, 'cut to card'],
  ].forEach(([f, e], i) => {
    riser(o, f / FPS, 0.25, 0.22, r);
    cue(
      `R${i + 1}`,
      f,
      `riser into ${e}`,
      'filtered noise sweep 0.25 s',
      8,
      2,
      'accent',
    );
  });
  return o;
}

function ambience() {
  const o = mono();
  const r = rng(SEED + 2);
  // Roasting crackle through day 1, soft room tone, door-step air.
  for (let k = 0; k < 90; k++) {
    const t = 2.5 + r() * 2.4;
    noiseBurst(o, t, 0.012, 0.35 * r(), r, 200);
  }
  const room = mono();
  for (let i = 0; i < N; i++) room[i] = (r() * 2 - 1) * 0.03;
  lowpass(room, 700);
  for (let i = 0; i < N; i++) o[i] += room[i];
  noiseBurst(o, 232 / FPS, 1.4, 0.05, r, 2.5);
  cue('M1', 75, 'roasting crackle', 'noise ticks, 12 ms', 72, -12, 'ambience');
  cue('M2', 0, 'room tone', 'low-passed noise 700 Hz', 450, -18, 'ambience');
  return o;
}

function pan(m, p) {
  const l = new Float32Array(N);
  const rr = new Float32Array(N);
  const gl = Math.cos(((p + 1) * Math.PI) / 4);
  const gr = Math.sin(((p + 1) * Math.PI) / 4);
  for (let i = 0; i < N; i++) {
    l[i] = m[i] * gl;
    rr[i] = m[i] * gr;
  }
  return [l, rr];
}

const stems = { bed: bed(), accents: accents(), ambience: ambience() };
const gains = JSON.parse(
  process.env.GAINS ?? '{"bed":1,"accents":1,"ambience":1}',
);
const pans = { bed: 0, accents: 0, ambience: 0.15 };
const fade = (m) => {
  const a = fr(446);
  for (let i = a; i < N; i++) m[i] *= Math.max(0, 1 - (i - a) / (N - a));
  for (let i = 0; i < 96; i++) m[i] *= i / 96;
};
const mixL = new Float32Array(N);
const mixR = new Float32Array(N);
for (const [k, m] of Object.entries(stems)) {
  fade(m);
  const [l, r] = pan(m, pans[k]);
  fs.writeFileSync(path.join(out, `${k}.wav`), toWav(l, r));
  for (let i = 0; i < N; i++) {
    mixL[i] += l[i] * gains[k];
    mixR[i] += r[i] * gains[k];
  }
}
void db;
fs.writeFileSync(path.join(out, 'mix-raw.wav'), toWav(mixL, mixR));
fs.writeFileSync(path.join(out, 'events.json'), JSON.stringify(EVENTS));
fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(CUES, null, 1));
console.log('audio written', out, SR);
