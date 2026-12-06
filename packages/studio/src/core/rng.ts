// Seeded random numbers: mulberry32, a small public-domain mixer.
// Same seed, same list, on any machine. No clock, no Math.random.

/** Returns a function giving numbers in 0 up to (not including) 1. */
export function seeded(seed: number): () => number {
  let a = (Math.trunc(seed) >>> 0) || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seeded shuffle of 0..n-1 (Fisher-Yates). */
export function shuffled(n: number, seed: number): number[] {
  const rnd = seeded(seed);
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j] as number, out[i] as number];
  }
  return out;
}
