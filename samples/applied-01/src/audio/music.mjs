import {buffer, put, expo} from './dsp.mjs';
import {pluck, pad, kick, bass, hat, clap, tom, riser} from './voices.mjs';

const BEAT = 0.5; // 120 bpm: one bar is 2.0 s, a frame is 1/30 s
const CHORDS = [
  [50, 53, 57, 60, 64], [50, 53, 57, 60, 64], [46, 53, 57, 60, 62],
  [43, 50, 55, 58, 62], [50, 53, 57, 60, 64], [46, 53, 57, 60, 62],
  [53, 57, 60, 64, 67], [50, 53, 57, 60, 64],
];
const ROOTS = [38, 38, 34, 31, 38, 34, 41, 38];
const ARP = [0, 2, 4, 2, 3, 2, 4, 1];

// What plays in each bar (0-based): [kick, hat, clap, bass, pad, arp]
const PLAN = [
  [1, 0, 0, 0, 0, 1], [1, 1, 0, 1, 1, 0], [2, 1, 1, 1, 1, 2],
  [0, 0, 0, 0, 2, 3], [1, 1, 0, 1, 1, 2], [2, 1, 1, 1, 1, 2],
  [2, 2, 1, 2, 2, 2], [0, 0, 0, 0, 0, 0],
];

function drums(b, bar, p, t0) {
  const [k, h, c] = p;
  for (let i = 0; i < 4; i++) {
    const t = t0 + i * BEAT;
    if (k === 2 || (k === 1 && i % 2 === 0)) put(b, t, kick(0.9), 0.55);
    if (c && i % 2 === 1) put(b, t, clap(0.8), 0.28, 0.1);
  }
  if (h) for (let i = 0; i < 8; i++) {
    const open = i % 2 === 1;
    const vol = h === 2 ? 0.16 : 0.1;
    put(b, t0 + i * BEAT / 2, hat(open && h === 2, vol), 1, open ? 0.3 : -0.3);
  }
  if (bar === 0) for (let i = 4; i < 8; i++) {
    put(b, t0 + i * BEAT / 2, hat(false, 0.07), 1, -0.2);
  }
}

function tumble(b, t0) {
  for (let i = 0; i < 16; i++) {
    const m = 45 + [0, 3, 7, 5][i % 4] + (i % 3) * 2;
    const vol = 0.35 + 0.1 * (i % 2);
    put(b, t0 + i * BEAT / 4, tom(m, vol), 0.18, i % 2 ? 0.3 : -0.3);
  }
}

function harmony(b, bar, p, t0) {
  const [, , , ba, pd, ar] = p;
  if (ba) for (let i = 0; i < 8; i++) {
    if (ba === 1 && i % 3 === 1) continue;
    put(b, t0 + i * BEAT / 2, bass(ROOTS[bar], 0.22), 0.5);
  }
  if (pd) put(b, t0, pad(CHORDS[bar], 2.0, pd === 2 ? 2400 : 1100), 0.22, 0);
  if (ar) for (let i = 0; i < 8; i++) {
    if (ar === 1 && i < 5) continue;
    if (ar === 3 && i % 2) continue;
    const n = CHORDS[bar][ARP[i] % 5] + 12;
    put(b, t0 + i * BEAT / 2, pluck(n, ar === 3 ? 1.2 : 0.7, 0.55),
      0.30, (i % 4 - 1.5) * 0.25);
  }
}

// Cuts get a short tick on the beat so picture and sound lock.
function ticks(b) {
  for (const t of [2.0, 5.0, 6.5, 9.0]) {
    put(b, t, hat(true, 0.5), 0.5, 0);
  }
}

export function musicTrack(seconds) {
  const b = buffer(seconds);
  PLAN.forEach((p, bar) => {
    const t0 = bar * 2;
    if (bar < 7) {
      drums(b, bar, p, t0);
      if (bar === 1) tumble(b, t0);
      harmony(b, bar, p, t0);
    }
  });
  put(b, 7.0, riser(1.0, 0.5), 0.35);
  put(b, 11.0, riser(1.0, 0.5), 0.4);
  ticks(b);
  // Button: the last chord on 14.0, ringing to the end.
  CHORDS[7].forEach((m, i) => {
    put(b, 14.0 + i * 0.012, pluck(m + 12, 1.0, 0.6), 0.3, (i - 2) * 0.2);
  });
  put(b, 14.0, pad(CHORDS[7], 1.0, 2000, 0.01), 0.25);
  put(b, 14.0, bass(38, 1.0), 0.55);
  put(b, 14.0, kick(1), 0.6);
  return b;
}
export {expo};
