// Notifications, status cues and stings: tuned notes with a short
// room, in a major or minor key. A rise reads as yes, a fall as no.
import { add, env, fade, fm, midi, room, scale, soft, wave }
  from "./dsp.mjs";

const mk = (kind, id, tags, make) => ({ id, kind, tags, make });
const pad = (i) => String(i + 1).padStart(2, "0");
const out = [];

const note = (n, dur, ratio = 2, idx = 1) => fm(dur, midi(n), ratio, idx,
  (t) => env(t, 0.004, dur / 4));
const seq = (ns, gap, dur, ratio, idx) => ns.reduce((a, n, i) =>
  add(a, note(n, dur, ratio, idx), i * gap), new Float32Array(0));

// Notification: two or three notes; timbre changes with the index.
const NT = [[84, 91], [79, 86, 91], [88, 83], [76, 83, 88], [91, 96],
  [81, 88], [84, 88, 91], [86, 79], [93, 88, 84], [72, 79, 84],
  [96, 91], [83, 90], [88, 91, 96], [77, 84]];
NT.forEach((ns, i) => {
  const ratio = [2, 3.5, 1, 5.19][i % 4], idx = 0.6 + (i % 3) * 0.5;
  out.push(mk("notification", `chime-${pad(i)}`,
    ["notification", "chime", ns.length > 2 ? "triple" : "double"],
    () => fade(room(seq(ns, 0.11, 0.55, ratio, idx), 0.2, 1, 0.3),
      0.003, 0.08)));
});

// Success: a rising fifth or octave. Error: a low falling pair.
for (let i = 0; i < 8; i++) {
  const r = 60 + i * 2, up = [7, 12, 4, 7][i % 4];
  out.push(mk("status", `success-${pad(i)}`, ["success", "done", "rise"],
    () => fade(room(add(note(r + 12, 0.35, 2, 0.8),
      note(r + 12 + up, 0.6, 2, 0.8), 0.12), 0.2, 1, 0.25),
    0.003, 0.08)));
}
for (let i = 0; i < 8; i++) {
  const r = 52 + i, dn = [5, 6, 3, 7][i % 4];
  out.push(mk("status", `error-${pad(i)}`, ["error", "fail", "fall"],
    () => fade(soft(add(note(r + dn, 0.22, 1.5, 2.4),
      note(r, 0.5, 1.5, 2.4), 0.14), 1.4), 0.003, 0.06)));
}
for (let i = 0; i < 4; i++) {
  const r = 64 + i * 3;
  out.push(mk("status", `warning-${pad(i)}`, ["warning", "alert", "pair"],
    () => fade(add(note(r, 0.18, 1, 1.4), note(r, 0.3, 1, 1.4), 0.2),
      0.003, 0.05)));
}

// Sting: an arpeggio resolving on a held chord, in major or minor.
const CH = [[0, 4, 7, 12], [0, 3, 7, 12], [0, 5, 9, 14], [0, 4, 9, 16]];
for (let i = 0; i < 12; i++) {
  const root = 52 + (i % 6) * 2, ch = CH[i % 4], dur = 1.2 + (i % 3) * 0.6;
  out.push(mk("sting", `sting-${pad(i)}`,
    ["sting", ch[1] === 3 ? "minor" : "major", dur > 2 ? "long" : "short"],
    () => {
      const arp = seq(ch.map((c) => root + 12 + c), 0.09, 0.5, 2, 0.7);
      const pad2 = ch.slice(0, 3).reduce((a, c) => add(a,
        scale(wave(dur, midi(root + c), "saw",
          (t) => env(t, 0.05, dur / 2.5)), 0.12)), new Float32Array(0));
      return fade(room(add(arp, pad2, 0.34), 0.28, 1.2, 0.5), 0.003, 0.1);
    }));
}

export const TONAL = out;
