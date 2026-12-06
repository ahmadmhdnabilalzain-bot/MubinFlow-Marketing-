// Small offline synth helpers. Deterministic: a fixed seed, 48 kHz.
export const SR = 48000;
export const FPS = 30;
export const DUR = 15;
export const N = SR * DUR;
// Every onset time (s) the synth places: used to tell designed onsets
// from clicks.
export const EVENTS = [];

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const fr = (f) => Math.round((f / FPS) * SR);
export const db = (x) => Math.pow(10, x / 20);
export const mono = () => new Float32Array(N);

// One-pole low-pass in place.
export function lowpass(buf, hz) {
  const a = 1 - Math.exp((-2 * Math.PI * hz) / SR);
  let y = 0;
  for (let i = 0; i < buf.length; i++) buf[i] = y += a * (buf[i] - y);
}

export function highpass(buf, hz) {
  const a = Math.exp((-2 * Math.PI * hz) / SR);
  let x1 = 0;
  let y = 0;
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i];
    y = a * (y + x - x1);
    x1 = x;
    buf[i] = y;
  }
}

// Add a note: shape 'sine' | 'tri' | 'saw'; exponential decay envelope.
export function note(
  out,
  t0,
  hz,
  len,
  amp,
  shape = 'sine',
  att = 0.004,
  dec = 6,
) {
  EVENTS.push(t0);
  const i0 = Math.round(t0 * SR);
  const n = Math.round(len * SR);
  for (let k = 0; k < n && i0 + k < out.length; k++) {
    const t = k / SR;
    const ph = (hz * t) % 1;
    let v = Math.sin(2 * Math.PI * ph);
    if (shape === 'tri') v = 4 * Math.abs(ph - 0.5) - 1;
    if (shape === 'saw') v = 2 * ph - 1;
    const env =
      Math.min(1, t / att) * Math.exp(-dec * t) * Math.min(1, (len - t) / 0.01);
    out[i0 + k] += v * env * amp;
  }
}

export function noiseBurst(out, t0, len, amp, rand, dec = 30) {
  EVENTS.push(t0);
  const i0 = Math.round(t0 * SR);
  const n = Math.round(len * SR);
  for (let k = 0; k < n && i0 + k < out.length; k++) {
    out[i0 + k] += (rand() * 2 - 1) * amp * Math.exp((-dec * k) / SR);
  }
}

// A rising filtered-noise sweep that ends at t1 (a cut).
export function riser(out, t1, len, amp, rand) {
  const i0 = Math.round((t1 - len) * SR);
  const n = Math.round(len * SR);
  const tmp = new Float32Array(n);
  for (let k = 0; k < n; k++) tmp[k] = rand() * 2 - 1;
  lowpass(tmp, 2400);
  highpass(tmp, 500);
  for (let k = 0; k < n; k++) {
    const p = k / n;
    if (i0 + k >= 0)
      out[i0 + k] += tmp[k] * amp * p * p * (1 - Math.pow(p, 20));
  }
}

export function toWav(left, right, bits32 = true) {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 8);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 8, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(3, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 8, 28);
  buf.writeUInt16LE(8, 32);
  buf.writeUInt16LE(32, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 8, 40);
  for (let i = 0; i < n; i++) {
    buf.writeFloatLE(left[i], 44 + i * 8);
    buf.writeFloatLE(right[i], 48 + i * 8);
  }
  return buf;
}
