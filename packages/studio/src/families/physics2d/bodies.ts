// Bodies of the physics2d family: the shapes an icon can take, the
// seeded drop layout and the canvas box they must stay inside.
// World units are px / SCALE so the solver works in metres.
export const SCALE = 100;

export type IconKind = 'circle' | 'box' | 'hex';

export interface BodySpec {
  kind: IconKind;
  /** Half size in px (radius for circle and hex). */
  half: number;
  x: number;
  y: number;
  angle: number;
  color: string;
}

export interface Pose {
  x: number;
  y: number;
  /** Radians. */
  angle: number;
}

/** Seeded generator (mulberry32): same seed, same numbers. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const KINDS: readonly IconKind[] = ['circle', 'box', 'hex'];

/** Where `count` icons start: a staggered column above the floor. */
export function spawn(
  count: number, seed: number, left: number, right: number,
  palette: readonly string[],
): BodySpec[] {
  const r = rng(seed);
  const out: BodySpec[] = [];
  for (let i = 0; i < count; i++) {
    const half = 34 + Math.floor(r() * 14);
    const span = Math.max(1, right - left - 2 * (half + 6));
    out.push({
      kind: KINDS[Math.floor(r() * KINDS.length)] as IconKind, half,
      x: left + half + 6 + r() * span,
      y: -half - i * 75 - r() * 40,
      angle: (r() - 0.5) * 1.2,
      color: palette[i % palette.length] as string,
    });
  }
  return out;
}

/** Corner points of a regular hexagon of radius `r`, rotated by `a`. */
export function hexPoints(r: number, a = 0): [number, number][] {
  return Array.from({ length: 6 }, (_, i) => [
    r * Math.cos(a + (i * Math.PI) / 3), r * Math.sin(a + (i * Math.PI) / 3),
  ] as [number, number]);
}

/** Furthest a body reaches from its centre, px. */
export function reach(b: Pick<BodySpec, 'kind' | 'half'>): number {
  return b.kind === 'box' ? b.half * Math.SQRT2 : b.half;
}
