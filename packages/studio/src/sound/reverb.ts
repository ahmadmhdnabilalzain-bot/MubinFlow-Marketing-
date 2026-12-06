// A short reverb for tail and width: four damped combs and two
// all-passes (Schroeder), different delays left and right.
import { Biquad } from './dsp';
import { SAMPLE_RATE } from './rng';

const COMBS = [1557, 1617, 1491, 1422];
const ALLPASS = [556, 441];
const SCALE = SAMPLE_RATE / 44100;

class Comb {
  private buf: Float32Array;
  private i = 0;
  private lp = 0;

  constructor(len: number, private fb: number, private damp: number) {
    this.buf = new Float32Array(len);
  }

  process(x: number): number {
    const y = this.buf[this.i] ?? 0;
    this.lp = y * (1 - this.damp) + this.lp * this.damp;
    this.buf[this.i] = x + this.lp * this.fb;
    this.i = (this.i + 1) % this.buf.length;
    return y;
  }
}

class Allpass {
  private buf: Float32Array;
  private i = 0;

  constructor(len: number) {
    this.buf = new Float32Array(len);
  }

  process(x: number): number {
    const d = this.buf[this.i] ?? 0;
    const y = d - x;
    this.buf[this.i] = x + d * 0.5;
    this.i = (this.i + 1) % this.buf.length;
    return y;
  }
}

function chain(spread: number, rt60: number) {
  const combs = COMBS.map((d) => {
    const len = Math.round((d + spread) * SCALE);
    const fb = 10 ** ((-3 * len) / (rt60 * SAMPLE_RATE));
    return new Comb(len, fb, 0.35);
  });
  const aps = ALLPASS.map((d) => new Allpass(Math.round((d + spread) * SCALE)));
  return (x: number): number => {
    let s = 0;
    for (const c of combs) s += c.process(x);
    for (const a of aps) s = a.process(s);
    return s * 0.25;
  };
}

/** Wet signal only, left and right, for a mono input. */
export function reverbWet(
  input: Float32Array, rt60: number, tail: number,
): [Float32Array, Float32Array] {
  const n = input.length + tail;
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const fl = chain(0, rt60);
  const fr = chain(23, rt60);
  const pre = Math.round(0.002 * SAMPLE_RATE);
  const hp = new Biquad('highpass', 250, 0.7071);
  for (let i = 0; i < n; i++) {
    const x = hp.process(i >= pre ? (input[i - pre] ?? 0) : 0);
    left[i] = fl(x);
    right[i] = fr(x);
  }
  return [left, right];
}
