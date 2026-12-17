// Small synthesis toolkit: everything is plain arithmetic on
// Float32Array buffers at one sample rate. Nothing here reads a
// recording; every sound is made from oscillators, noise, filters.
export const SR = 44100;
const TAU = Math.PI * 2;

/** Seeded generator (mulberry32): the same seed gives the same sound. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const buf = (sec) => new Float32Array(Math.round(sec * SR));
export const secs = (x) => x.length / SR;

/** Sample-by-sample builder: fn(t seconds, i) returns a value. */
export function gen(sec, fn) {
  const o = buf(sec);
  for (let i = 0; i < o.length; i++) o[i] = fn(i / SR, i);
  return o;
}

/** Exponential decay with a linear attack, both in seconds. */
export const env = (t, attack, decay) =>
  (attack > 0 ? Math.min(1, t / attack) : 1) * Math.exp(-t / decay);

export const midi = (n) => 440 * 2 ** ((n - 69) / 12);

export function white(sec, rand) {
  return gen(sec, () => rand() * 2 - 1);
}

/** Pink-ish noise (Paul Kellet's filter). */
export function pink(sec, rand) {
  let b0 = 0, b1 = 0, b2 = 0;
  return gen(sec, () => {
    const w = rand() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    return (b0 + b1 + b2 + w * 0.1848) * 0.25;
  });
}

function coeffs(type, f, q) {
  const w = TAU * Math.min(Math.max(f, 20), SR * 0.45) / SR;
  const al = Math.sin(w) / (2 * q), c = Math.cos(w);
  const set = {
    lp: [(1 - c) / 2, 1 - c, (1 - c) / 2],
    hp: [(1 + c) / 2, -(1 + c), (1 + c) / 2],
    bp: [al, 0, -al],
  }[type];
  const a0 = 1 + al;
  return { b: set.map((v) => v / a0), a1: -2 * c / a0, a2: (1 - al) / a0 };
}

/** Biquad with a moving cutoff: hz(t) is read every 32 samples. */
export function filter(x, type, hz, q = 0.707) {
  const o = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, k = null;
  for (let i = 0; i < x.length; i++) {
    if (i % 32 === 0) k = coeffs(type, hz(i / SR), q);
    const y = k.b[0] * x[i] + k.b[1] * x1 + k.b[2] * x2
      - k.a1 * y1 - k.a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
    o[i] = y;
  }
  return o;
}

export const lowpass = (x, f, q) => filter(x, "lp", () => f, q);
export const highpass = (x, f, q) => filter(x, "hp", () => f, q);

/** Sine with an optional frequency path f(t); phase is integrated. */
export function tone(sec, f, amp = (t) => 1) {
  let ph = 0;
  return gen(sec, (t) => {
    const hz = typeof f === "function" ? f(t) : f;
    ph += TAU * hz / SR;
    return Math.sin(ph) * amp(t);
  });
}

/** Two-operator FM: a carrier bent by a modulator at ratio r. */
export function fm(sec, hz, ratio, index, amp) {
  return gen(sec, (t) => Math.sin(TAU * hz * t + index * amp(t)
    * Math.sin(TAU * hz * ratio * t)) * amp(t));
}

/** Band-limited saw or square from a few harmonics. */
export function wave(sec, hz, shape, amp = () => 1) {
  const n = Math.max(1, Math.floor(SR * 0.4 / hz));
  return gen(sec, (t) => {
    let s = 0;
    for (let h = 1; h <= Math.min(n, 24); h++) {
      if (shape === "square" && h % 2 === 0) continue;
      s += Math.sin(TAU * hz * h * t) / h;
    }
    return s * 0.6 * amp(t);
  });
}

export function add(a, b, at = 0, g = 1) {
  const o = new Float32Array(Math.max(a.length, at + b.length));
  o.set(a);
  const s = Math.round(at * SR);
  for (let i = 0; i < b.length; i++) o[s + i] += b[i] * g;
  return o;
}

export const scale = (x, g) => x.map((v) => v * g);
export const mul = (x, fn) => x.map((v, i) => v * fn(i / SR));

/** Short linear fades keep every file free of clicks at its ends. */
export function fade(x, inS = 0.002, outS = 0.01) {
  const a = Math.round(inS * SR), b = Math.round(outS * SR);
  return x.map((v, i) => v * Math.min(1, i / (a || 1),
    (x.length - 1 - i) / (b || 1)));
}

export const soft = (x, drive = 1) =>
  x.map((v) => Math.tanh(v * drive) / Math.tanh(drive));

/** A small Schroeder room: four combs, two allpasses. */
export function room(x, mix = 0.25, size = 1, tail = 0.3) {
  const len = x.length + Math.round(tail * SR);
  const dry = new Float32Array(len);
  dry.set(x);
  const wet = new Float32Array(len);
  for (const ms of [29.7, 37.1, 41.1, 43.7]) {
    const d = Math.round(ms * size * SR / 1000);
    for (let i = 0; i < len; i++) {
      wet[i] += (dry[i] + (i >= d ? wet[i - d] * 0.62 : 0)) * 0.25;
    }
  }
  return dry.map((v, i) => v * (1 - mix) + wet[i] * mix * 1.6);
}

/** Cross-fades the tail into the head so the bed loops with no seam. */
export function loopable(x, overlapS = 1.5) {
  const n = Math.round(overlapS * SR), len = x.length - n;
  const o = x.slice(0, len);
  for (let i = 0; i < n; i++) {
    const w = i / n;
    o[i] = x[i] * w + x[len + i] * (1 - w);
  }
  return o;
}

export function peak(x) {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  return m;
}
