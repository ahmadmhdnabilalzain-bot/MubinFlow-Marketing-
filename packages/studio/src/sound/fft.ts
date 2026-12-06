// A radix-2 FFT and the power spectrum built on it. Written here.

/** In-place complex FFT; length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j] as number, re[i] as number];
      [im[i], im[j]] = [im[j] as number, im[i] as number];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) butterfly(re, im, i, len, ang);
  }
}

function butterfly(re: Float64Array, im: Float64Array, i: number,
  len: number, ang: number): void {
  for (let k = 0; k < len / 2; k++) {
    const wr = Math.cos(ang * k);
    const wi = Math.sin(ang * k);
    const a = i + k;
    const b = a + len / 2;
    const xr = (re[b] as number) * wr - (im[b] as number) * wi;
    const xi = (re[b] as number) * wi + (im[b] as number) * wr;
    re[b] = (re[a] as number) - xr; im[b] = (im[a] as number) - xi;
    re[a] = (re[a] as number) + xr; im[a] = (im[a] as number) + xi;
  }
}

/** Power per bin (n/2 + 1 bins) of a signal zero-padded to `size`. */
export function powerSpectrum(x: Float32Array, size: number): Float64Array {
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  const n = Math.min(x.length, size);
  for (let i = 0; i < n; i++) {
    re[i] = (x[i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  }
  fft(re, im);
  const p = new Float64Array(size / 2 + 1);
  for (let k = 0; k < p.length; k++) {
    p[k] = (re[k] as number) ** 2 + (im[k] as number) ** 2;
  }
  return p;
}

/** Share of power between two frequencies, from a power spectrum. */
export function bandShare(p: Float64Array, sr: number, lo: number,
  hi: number): number {
  const size = (p.length - 1) * 2;
  let band = 0;
  let all = 0;
  for (let k = 1; k < p.length; k++) {
    const f = (k * sr) / size;
    all += p[k] as number;
    if (f >= lo && f < hi) band += p[k] as number;
  }
  return all > 0 ? band / all : 0;
}
