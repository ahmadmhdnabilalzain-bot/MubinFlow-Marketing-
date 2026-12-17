// 12 second beds. Each is made 13.5 s long and cross-faded at the
// ends so it loops with no seam; levels stay steady, with slow drift.
import { add, filter, gen, highpass, loopable, lowpass, midi,
  mul, pink, rng, scale, tone, white } from "./dsp.mjs";

const LEN = 12, OVER = 1.5, RAW = LEN + OVER;
const mk = (id, tags, make) => ({ id, kind: "ambience", tags,
  make: (s) => loopable(make(s), OVER) });
// Slow drift between 1 - d and 1 (a 0.1 to 0.3 Hz swell).
const drift = (hz, d, ph = 0) => (t) =>
  1 - d * (0.5 + 0.5 * Math.sin(6.2832 * hz * t + ph));
const hum = (hz, n, g) => gen(RAW, (t) => {
  let s = 0;
  for (let h = 1; h <= n; h++) s += Math.sin(6.2832 * hz * h * t) / h;
  return s * g;
});

export const AMBIENCE = [
  mk("room-tone-air", ["room", "air", "neutral"], (s) =>
    lowpass(pink(RAW, rng(s)), 1800).map((v) => v * 0.5)),
  mk("desert-wind", ["wind", "desert", "outdoor"], (s) =>
    mul(filter(pink(RAW, rng(s)), "bp", (t) => 500 + 300 *
      Math.sin(t * 0.9), 0.9), drift(0.17, 0.6))),
  mk("hvac-hum", ["hum", "office", "air-con"], (s) =>
    add(lowpass(pink(RAW, rng(s)), 900), hum(100, 3, 0.05))),
  mk("soft-pad-warm", ["pad", "warm", "drone"], () =>
    mul(add(add(tone(RAW, midi(48)), tone(RAW, midi(55)), 0, 0.7),
      tone(RAW, midi(60) * 1.003), 0, 0.5), drift(0.12, 0.35))),
  mk("soft-pad-bright", ["pad", "bright", "drone"], () =>
    mul(add(add(tone(RAW, midi(60)), tone(RAW, midi(67)), 0, 0.6),
      tone(RAW, midi(76) * 0.998), 0, 0.4), drift(0.2, 0.4, 1))),
  mk("night-hush", ["night", "quiet", "outdoor"], (s) =>
    scale(lowpass(white(RAW, rng(s)), 700), 0.35)),
  mk("studio-hiss-low", ["studio", "low", "noise"], (s) =>
    highpass(lowpass(pink(RAW, rng(s)), 6000), 120)),
  mk("shimmer-air", ["shimmer", "bright", "air"], (s) =>
    mul(highpass(pink(RAW, rng(s)), 2500), drift(0.25, 0.5, 2))),
  mk("sea-swell", ["sea", "swell", "outdoor"], (s) =>
    mul(lowpass(pink(RAW, rng(s)), 1100), (t) =>
      0.35 + 0.65 * (0.5 + 0.5 * Math.sin(6.2832 * 0.083 * t)))),
  mk("lounge-bed", ["lounge", "warm", "room"], (s) =>
    add(mul(add(tone(RAW, midi(43)), tone(RAW, midi(50)), 0, 0.5),
      drift(0.09, 0.3)), lowpass(pink(RAW, rng(s)), 600), 0, 0.5)),
];
