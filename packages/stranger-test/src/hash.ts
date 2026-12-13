// A perceptual hash: 64 bits from the low frequencies of a 32 px grey
// image. Two images that look alike differ in few bits; unrelated
// images differ in about half of them.
import { resize, type Gray } from "./gray";

export type Hash = Uint8Array;
const N = 32, K = 8;

const COS: Float64Array[] = Array.from({ length: K }, (_, u) =>
  Float64Array.from({ length: N }, (_, x) =>
    Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N))));

function coefficients(g: Gray): number[] {
  const out: number[] = [];
  for (let v = 0; v < K; v++) {
    for (let u = 0; u < K; u++) {
      let s = 0;
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          s += g.px[y * N + x]! * COS[u]![x]! * COS[v]![y]!;
        }
      }
      out.push(s);
    }
  }
  return out;
}

function median(v: number[]): number {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** The hash of a grey image of any size. */
export function phash(g: Gray): Hash {
  const c = coefficients(resize(g, N, N));
  const cut = median(c.slice(1));
  return Uint8Array.from(c, (v) => (v > cut ? 1 : 0));
}

/** Bits that differ, 0 to 64. */
export function distance(a: Hash, b: Hash): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

export function hex(h: Hash): string {
  let out = "";
  for (let i = 0; i < h.length; i += 4) {
    out += (h[i]! * 8 + h[i + 1]! * 4 + h[i + 2]! * 2 + h[i + 3]!)
      .toString(16);
  }
  return out;
}
