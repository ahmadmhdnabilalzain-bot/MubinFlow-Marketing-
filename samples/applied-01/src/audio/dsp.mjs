// Tiny synthesis kit: everything is computed, nothing is sampled.
export const SR = 48000;
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

export function buffer(seconds) {
  const n = Math.round(seconds * SR);
  return {l: new Float32Array(n), r: new Float32Array(n), n};
}

// Deterministic noise so each run gives the same file.
export function noiseGen(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
}

export const lp = (cut) => {
  const a = 1 - Math.exp(-2 * Math.PI * cut / SR);
  let y = 0;
  return (x) => (y += a * (x - y));
};
export const hp = (cut) => {
  const f = lp(cut);
  return (x) => x - f(x);
};
export const bp = (fc, q) => {
  const w = 2 * Math.PI * fc / SR;
  const al = Math.sin(w) / (2 * q);
  const b0 = al, a0 = 1 + al, a1 = -2 * Math.cos(w), a2 = 1 - al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => {
    const y = (b0 * x - b0 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
};

// Mix a mono signal into the buffer at `t0` seconds with pan -1..1.
export function put(buf, t0, sig, gain = 1, pan = 0) {
  const i0 = Math.round(t0 * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4);
  const gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < sig.length && i0 + i < buf.n; i++) {
    buf.l[i0 + i] += sig[i] * gl;
    buf.r[i0 + i] += sig[i] * gr;
  }
}

// Render a function of time (seconds) into a mono array.
export function make(dur, fn) {
  const n = Math.round(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / SR, i);
  return out;
}

export const expo = (t, tau) => Math.exp(-t / tau);
export const atk = (t, a) => Math.min(1, t / a);
