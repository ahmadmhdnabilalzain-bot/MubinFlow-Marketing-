// Seeded noise. Integer arithmetic only, so the same seed gives the
// same stream on any machine (mulberry32, a textbook generator).

export const SAMPLE_RATE = 48000;

export class Rng {
  private s: number;

  constructor(seed: number) {
    this.s = (Math.floor(seed) >>> 0) || 0x9e3779b9;
  }

  /** Uniform in [0, 1). */
  next(): number {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** White noise in [-1, 1). */
  noise(): number {
    return this.next() * 2 - 1;
  }
}

/** A seed for one named stream, so cues of one seed do not share noise. */
export function subSeed(seed: number, name: string): number {
  let h = (Math.floor(seed) >>> 0) ^ 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h = Math.imul(h ^ name.charCodeAt(i), 16777619) >>> 0;
  }
  return h >>> 0;
}
