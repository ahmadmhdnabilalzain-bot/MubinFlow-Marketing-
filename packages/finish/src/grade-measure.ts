// Pure maths on raw frames: the figures a step is proved by. They
// are measured on the clip before and on the clip after, by the same
// code, so the difference is the step's own doing.

/** Edge strength: mean of the strongest 2 percent of the Sobel
 * gradient on gray frames. Noise adds little to it, a blur takes it
 * away, so it reads as sharpness. */
export function sharpness(frames: Buffer[], w: number, h: number):
  number {
  let sum = 0;
  for (const f of frames) {
    const hist = new Uint32Array(2041);
    let n = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const gx = f[i - w + 1]! + 2 * f[i + 1]! + f[i + w + 1]!
          - f[i - w - 1]! - 2 * f[i - 1]! - f[i + w - 1]!;
        const gy = f[i + w - 1]! + 2 * f[i + w]! + f[i + w + 1]!
          - f[i - w - 1]! - 2 * f[i - w]! - f[i - w + 1]!;
        hist[Math.min(2040, Math.round(Math.hypot(gx, gy)))]!++;
        n++;
      }
    }
    sum += topMean(hist, Math.ceil(n * 0.02));
  }
  return sum / frames.length;
}

function topMean(hist: Uint32Array, count: number): number {
  let left = count;
  let total = 0;
  for (let v = hist.length - 1; v >= 0 && left > 0; v--) {
    const take = Math.min(left, hist[v]!);
    total += take * v;
    left -= take;
  }
  return total / count;
}

/** Noise: the standard deviation of the grain, from the median of the
 * absolute response of the 3x3 Laplacian-difference mask (Immerkaer,
 * 1996). Taking the median keeps edges from counting as noise. */
export function noiseSigma(frames: Buffer[], w: number, h: number):
  number {
  let sum = 0;
  for (const f of frames) {
    const hist = new Uint32Array(4081);
    let n = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const r = f[i - w - 1]! - 2 * f[i - w]! + f[i - w + 1]!
          - 2 * f[i - 1]! + 4 * f[i]! - 2 * f[i + 1]!
          + f[i + w - 1]! - 2 * f[i + w]! + f[i + w + 1]!;
        hist[Math.abs(r)]!++;
        n++;
      }
    }
    sum += median(hist, n) / (0.6745 * 6);
  }
  return sum / frames.length;
}

function median(hist: Uint32Array, n: number): number {
  let seen = 0;
  for (let v = 0; v < hist.length; v++) {
    seen += hist[v]!;
    if (seen >= n / 2) return v;
  }
  return 0;
}

/** Mean Rec. 709 luma (0..255) and mean saturation (0..1) of rgb24
 * frames, and the mean of each channel. */
export function colourMeans(frames: Buffer[]): { luma: number;
  saturation: number; rgb: [number, number, number] } {
  let luma = 0, sat = 0, count = 0;
  const rgb: [number, number, number] = [0, 0, 0];
  for (const f of frames) {
    for (let i = 0; i + 2 < f.length; i += 3) {
      const r = f[i]!, g = f[i + 1]!, b = f[i + 2]!;
      luma += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const mx = Math.max(r, g, b);
      sat += mx === 0 ? 0 : (mx - Math.min(r, g, b)) / mx;
      rgb[0] += r; rgb[1] += g; rgb[2] += b;
      count++;
    }
  }
  return { luma: luma / count, saturation: sat / count,
    rgb: [rgb[0] / count, rgb[1] / count, rgb[2] / count] };
}
