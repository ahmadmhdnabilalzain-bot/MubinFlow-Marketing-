// Gaussian blur on one channel, separable, edges clamped. Used to test
// that a silhouette still reads when it is soft.
export function gaussianKernel(sigma: number): Float32Array {
  const r = Math.max(1, Math.ceil(sigma * 3));
  const k = new Float32Array(r * 2 + 1);
  let sum = 0;
  for (let i = -r; i <= r; i++) {
    const v = Math.exp(-(i * i) / (2 * sigma * sigma));
    k[i + r] = v;
    sum += v;
  }
  return k.map((v) => v / sum);
}

function pass(src: Float32Array, w: number, h: number, k: Float32Array,
  horizontal: boolean): Float32Array {
  const out = new Float32Array(src.length), r = (k.length - 1) / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let i = -r; i <= r; i++) {
        const sx = horizontal ? Math.min(w - 1, Math.max(0, x + i)) : x;
        const sy = horizontal ? y : Math.min(h - 1, Math.max(0, y + i));
        acc += src[sy * w + sx]! * k[i + r]!;
      }
      out[y * w + x] = acc;
    }
  }
  return out;
}

/** Blur a w x h plane of values; `sigma` is in pixels. */
export function blurPlane(plane: Float32Array, w: number, h: number,
  sigma: number): Float32Array {
  const k = gaussianKernel(sigma);
  return pass(pass(plane, w, h, k, true), w, h, k, false);
}
