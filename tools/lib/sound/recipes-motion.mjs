// Whooshes, risers and impacts: shaped noise and falling sines.
import { add, env, fade, filter, lowpass, midi, mul, pink, rng, soft,
  tone, white } from "./dsp.mjs";

const bell = (t, d, a = 0.05) => Math.sin(Math.PI * Math.min(1, t / d))
  ** (a * 40 + 1);
const mk = (kind, id, tags, make) => ({ id, kind, tags, make });
const pad = (i) => String(i + 1).padStart(2, "0");
const out = [];

// Whoosh: band-passed noise with a moving centre, up, down or both.
const WH = [["up", 300, 4000], ["down", 4000, 300], ["pass", 500, 3000],
  ["wide", 200, 6000]];
for (let i = 0; i < 16; i++) {
  const [dir, f0, f1] = WH[i % 4], dur = 0.5 + (i % 4) * 0.25;
  const q = 0.8 + (i % 3) * 0.7;
  out.push(mk("whoosh", `whoosh-${dir}-${pad(i)}`,
    ["whoosh", dir, dur > 1 ? "long" : "short"], (s) => {
      const n = pink(dur, rng(s));
      const hz = (t) => dir === "pass"
        ? f0 * (f1 / f0) ** Math.sin(Math.PI * t / dur)
        : f0 * (f1 / f0) ** (t / dur);
      const y = filter(n, "bp", hz, q);
      return fade(mul(y, (t) => bell(t, dur, dir === "down" ? 0.02 : 0.06)
        * 3), 0.01, 0.05);
    }));
}
for (let i = 0; i < 6; i++) {
  const dur = 0.3 + i * 0.05;
  out.push(mk("whoosh", `swipe-${pad(i)}`, ["swipe", "slide", "short"],
    (s) => fade(mul(filter(white(dur, rng(s)), "bp",
      (t) => 1200 + 3000 * (t / dur), 1.2),
    (t) => bell(t, dur, 0.1) * 2), 0.005, 0.04)));
}

// Riser: noise rising in cutoff and level, or a tone sliding up.
for (let i = 0; i < 6; i++) {
  const dur = 2 + (i % 3) * 1;
  out.push(mk("riser", `riser-noise-${pad(i)}`, ["riser", "noise", "build"],
    (s) => fade(mul(filter(pink(dur, rng(s)), "lp",
      (t) => 300 * (14 + i) ** (t / dur) , 1 + i * 0.3),
    (t) => (t / dur) ** 2 * 3), 0.01, 0.03)));
}
for (let i = 0; i < 4; i++) {
  const dur = 2 + i * 0.7, f0 = midi(48 + i * 2), f1 = midi(72 + i * 2);
  out.push(mk("riser", `riser-tone-${pad(i)}`, ["riser", "tonal", "build"],
    () => fade(mul(add(tone(dur, (t) => f0 * (f1 / f0) ** (t / dur)),
      tone(dur, (t) => f0 * 1.5 * (f1 / f0) ** (t / dur)), 0, 0.5),
    (t) => (t / dur) ** 1.6), 0.01, 0.03)));
}

// Impact: a falling sine for weight, a noise burst for the strike.
const IM = [["boom", 90, 28, 1.6], ["thud", 140, 50, 0.5],
  ["hit", 220, 80, 0.7], ["drop", 70, 22, 2.2]];
for (let i = 0; i < 12; i++) {
  const [name, f0, f1, dur] = IM[i % 4], k = 1 + Math.floor(i / 4) * 0.25;
  out.push(mk("impact", `impact-${name}-${pad(i)}`,
    ["impact", name, dur > 1 ? "cinematic" : "short"], (s) => {
      const body = tone(dur, (t) => f1 + (f0 * k - f1) * Math.exp(-t * 9),
        (t) => env(t, 0.002, dur / 3));
      const hit = lowpass(white(0.25, rng(s)), 2500 / k)
        .map((v, j) => v * env(j / 44100, 0.001, 0.04));
      return fade(soft(add(body, hit, 0, 0.7), 1.5), 0.001, 0.05);
    }));
}

export const MOTION = out;
