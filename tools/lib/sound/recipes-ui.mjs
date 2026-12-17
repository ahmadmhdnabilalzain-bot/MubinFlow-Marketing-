// Interface sounds: short, soft, built from a tuned tick and a little
// filtered noise. Each recipe returns { id, kind, tags, make(seed) }.
import { add, env, fade, fm, highpass, lowpass, midi, rng, scale, tone,
  white } from "./dsp.mjs";

const tick = (hz, dur, ratio, idx) => fm(dur, hz, ratio, idx,
  (t) => env(t, 0.002, dur / 5));
const noiseTick = (dur, hp, lp, seed) => {
  const n = white(dur, rng(seed));
  return lowpass(highpass(n, hp), lp).map((v, i) =>
    v * env(i / 44100, 0.001, dur / 6));
};

const mk = (id, tags, make) => ({ id, kind: "ui", tags, make });
const out = [];

[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((i) => {
  const hz = midi(84 + (i % 6) * 2 - (i > 5 ? 12 : 0));
  out.push(mk(`click-${String(i + 1).padStart(2, "0")}`,
    ["click", i > 5 ? "soft" : "bright", "button"],
    (s) => fade(add(tick(hz, 0.12, 2, 1.5 + (i % 3) * 0.4),
      noiseTick(0.02, 2500, 9000, s), 0, 0.3))));
});

[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => {
  const hz = midi(88 + i);
  out.push(mk(`hover-${String(i + 1).padStart(2, "0")}`,
    ["hover", "light", i % 2 ? "airy" : "glass"],
    () => fade(scale(tick(hz, 0.09, 3.01, 0.8), 0.7), 0.004, 0.02)));
});

[0, 1, 2, 3].forEach((i) => {
  const lo = midi(72 + i * 2), hi = midi(79 + i * 2);
  out.push(mk(`toggle-on-${i + 1}`, ["toggle", "on", "switch"],
    () => fade(add(tick(lo, 0.08, 2, 1), tick(hi, 0.1, 2, 1), 0.05))));
  out.push(mk(`toggle-off-${i + 1}`, ["toggle", "off", "switch"],
    () => fade(add(tick(hi, 0.08, 2, 1), tick(lo, 0.1, 2, 1), 0.05))));
});

[0, 1, 2, 3, 4, 5].forEach((i) => {
  const hz = midi(60 + i * 3);
  out.push(mk(`tap-${i + 1}`, ["tap", "touch", "wood"],
    (s) => fade(add(tick(hz, 0.1, 1.41, 2.2),
      noiseTick(0.03, 600, 3500, s), 0, 0.6), 0.001, 0.02)));
});

[0, 1, 2, 3, 4, 5].forEach((i) => {
  const hz = midi(70 + (i % 3) * 2);
  out.push(mk(`key-${i + 1}`, ["keyboard", "typing", "key"],
    (s) => fade(add(noiseTick(0.05, 1200, 6000 + i * 600, s),
      tick(hz * 0.5, 0.06, 1.5, 1.2), 0, 0.5), 0.001, 0.015)));
});

[0, 1, 2, 3, 4, 5].forEach((i) => {
  const hz = midi(79 + i * 2);
  out.push(mk(`select-${i + 1}`, ["select", "tick", "list"],
    () => fade(tick(hz, 0.07, 2, 0.9), 0.001, 0.02)));
});

[0, 1, 2, 3].forEach((i) => {
  const a = midi(67 + i), b = midi(74 + i);
  out.push(mk(`drag-drop-${i + 1}`, ["drag", "drop", "move"],
    () => fade(add(scale(tone(0.12, (t) => a + (b - a) * t * 8,
      (t) => env(t, 0.01, 0.05)), 0.5), tick(a * 0.5, 0.1, 2, 1), 0.1),
    0.004, 0.03)));
});

[0, 1, 2, 3].forEach((i) => {
  out.push(mk(`slider-step-${i + 1}`, ["slider", "step", "tick"],
    () => fade(tick(midi(76 + i * 3), 0.04, 2, 0.6), 0.001, 0.01)));
});

export const UI = out;
