// Measures from raw grey pixels: a hash for repetition, sharpness
// for blur, mean frame difference for motion.

/** 64-bit average hash of an 8x8 grey frame, as a hex string. */
export function ahash(px: Uint8Array): string {
  let mean = 0;
  for (const v of px) mean += v;
  mean /= px.length;
  let bits = "";
  for (const v of px) bits += v >= mean ? "1" : "0";
  let hex = "";
  for (let i = 0; i < bits.length; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

export function hamming(a: string, b: string): number {
  let d = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    let x = parseInt(a[i]!, 16) ^ parseInt(b[i]!, 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d + Math.abs(a.length - b.length) * 4;
}

/** Variance of the Laplacian of a w x h grey frame. */
export function laplacianVariance(px: Uint8Array, w: number, h: number):
number {
  const vals: number[] = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      vals.push(4 * px[i]! - px[i - 1]! - px[i + 1]! - px[i - w]!
        - px[i + w]!);
    }
  }
  const m = vals.reduce((a, b) => a + b, 0) / vals.length;
  return vals.reduce((a, b) => a + (b - m) ** 2, 0) / vals.length;
}

/** 0..1: 0 is flat or blurred, 1 is crisp. */
export function sharpness(variance: number): number {
  return 1 - Math.exp(-variance / 300);
}

/** Mean absolute difference between frames, 0..1 (x20, clipped). */
export function motion(frames: Uint8Array[]): number {
  if (frames.length < 2) return 0;
  let total = 0;
  for (let f = 1; f < frames.length; f++) {
    let s = 0;
    const a = frames[f - 1]!;
    const b = frames[f]!;
    for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
    total += s / a.length / 255;
  }
  return Math.min(1, (total / (frames.length - 1)) * 20);
}
