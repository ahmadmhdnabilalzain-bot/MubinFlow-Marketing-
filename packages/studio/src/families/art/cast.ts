// The cast: each system a character of its own shape, colour, typeface
// and manner of moving, with eyes that look away until introduced.
import { mul, pose, ring, clamp01, rand, type Mat, type Pt } from './geom';
import { circle, shape, words, type Item } from './items';
import { textWidth } from './widths';
import type { Face, Manner, Member } from './types';

export interface Pose { dx: number; dy: number; rot: number; sx: number;
  sy: number }

/** How each manner idles: its own rhythm, never still. */
const MANNER: Record<Manner, (f: number, i: number) => Pose> = {
  formal: (f) => ({ dx: 0, dy: 7 * Math.sin(f / 17), rot: 3.5
    * Math.sin(f / 23), sx: 1, sy: 1 }),
  bouncy: (f) => { const h = Math.abs(Math.sin((f / 15) * Math.PI));
    return { dx: 0, dy: -34 * h, rot: 0, sx: 1.04 - 0.08 * h,
      sy: 0.96 + 0.08 * h }; },
  heavy: (f) => { const s = Math.floor(f / 15);
    const t = clamp01((f - s * 15) / 4);
    return { dx: 0, dy: -18 * Math.sin(t * Math.PI), rot: (s % 2 ? 3 : -3)
      * t, sx: 1, sy: 1 - (t >= 1 && f % 15 < 7 ? 0.035 : 0) }; },
  ticking: (f) => ({ dx: 0, dy: 3 * Math.sin(f / 9), rot: 5.5
    * (Math.floor(f / 8) % 4) - 8, sx: 1, sy: 1 }),
  floaty: (f, i) => ({ dx: 16 * Math.sin(f / 21 + i), dy: 14
    * Math.cos(f / 27 + i), rot: 4 * Math.sin(f / 31), sx: 1, sy: 1 }),
};

export const idle = (m: Manner, f: number, i = 0): Pose => MANNER[m](f, i);

export interface State {
  x: number; y: number; r: number;
  /** 0 faces us, 1 has turned its back on the side `away`. */
  turned: number;
  away: -1 | 1;
  gaze: Pt;
  eyes: boolean;
  /** Extra turn, degrees, and squash. */
  rot?: number; squash?: number; opacity?: number;
  /** 0..1: the name and face fade as it becomes a piece of the whole. */
  bare?: number;
}

const nameLines = (name: string): string[] => {
  const w = name.split(/\s+/);
  return w.length === 2 && name.length > 9 ? w : [name];
};

function label(id: string, m: Member, name: string, s: State, base: Mat,
  ink: string): Item[] {
  const rows = nameLines(name);
  // inside a hollow ring the words stand in the hole
  const most = s.r * (ink === m.colour ? 1.3
    : m.shape === 'disc' || m.shape === 'hex' ? 1.62 : 1.76);
  const tall = s.r * (m.face === 'condensed' ? 0.95 : 0.6);
  const size = Math.min(tall, ...rows.map((t) =>
    (most * 100) / textWidth(t, m.face, 100)));
  const drop = s.eyes ? s.r * 0.3 : 0;
  return rows.map((t, i) => words(`${id}-n${i}`, 'character', t,
    { face: m.face, size, fill: ink, opacity: (s.opacity ?? 1)
      * (1 - (s.bare ?? 0)) }, mul(base, pose(0, drop + size * 0.33
      + (i - (rows.length - 1) / 2) * size * 0.98))));
}

/** Two eyes: white, a dark pupil, a blink now and then. */
export function eyes(id: string, base: Mat, r: number, s: Pick<State,
  'turned' | 'away' | 'gaze' | 'opacity'>, ink: string, f: number,
seed: number): Item[] {
  const blink = (f + Math.floor(rand(seed) * 90)) % 74 < 4 ? 0.15 : 1;
  const slide = s.turned * s.away * r * 0.56;
  const narrow = 1 - 0.45 * s.turned;
  const gx = s.turned > 0.4 ? s.away : s.gaze[0];
  return [-1, 1].flatMap((side) => {
    const at = mul(base, pose(slide + side * r * 0.19 * narrow, -r * 0.44,
      0, narrow, blink));
    const o = s.opacity ?? 1;
    return [shape(`${id}-w${side}`, 'character', circle(r * 0.135),
      { fill: '#ffffff', opacity: o }, at),
    shape(`${id}-p${side}`, 'character', circle(r * 0.072),
      { fill: ink, opacity: o }, mul(at, pose(gx * r * 0.055,
        s.gaze[1] * r * 0.05)))];
  });
}

/** One character of the cast, at a place, in its manner. */
export function character(id: string, m: Member, name: string, s: State,
  f: number, ink: string, i = 0, outline?: Pt[]): Item[] {
  const p = idle(m.manner, f, i);
  const bare = s.bare ?? 0;
  const still = 1 - bare;
  const turn = 1 - 0.3 * Math.sin(s.turned * Math.PI);
  const base = pose(s.x + p.dx * still, s.y + p.dy * still,
    (p.rot + (s.rot ?? 0)) * still + s.turned * s.away * 7 * still,
    (1 + (p.sx - 1) * still) * turn,
    (1 + (p.sy - 1) * still) * (s.squash ?? 1));
  // a ring is hollow while it stands alone; joined, it is solid
  const hollow = m.shape === 'ring' && !outline;
  const body = shape(`${id}-body`, 'character', outline ?? ring(m.shape,
    s.r), { fill: m.colour, opacity: s.opacity ?? 1,
    ...(hollow ? { fill: 'none', stroke: m.colour,
      sw: s.r * 0.34 } : {}) }, base);
  return [body,
    ...(s.eyes ? eyes(id, base, s.r, { ...s, opacity: (s.opacity ?? 1)
      * clamp01(1 - bare * 2) }, ink, f, i + 1) : []),
    ...label(id, m, name, s, base, hollow ? m.colour : ink)];
}

/** The rest of the crowd: small ones peeking in from the edges. */
export function crowd(members: Member[], f: number, show: number,
  spots: Pt[], eyesOn: boolean, ink: string): Item[] {
  if (show <= 0) return [];
  return spots.flatMap((at, i) => {
    const m = members[i % members.length] as Member;
    const k = clamp01(show * spots.length - i * 0.6);
    const out = at[0] < 540 ? -1 : 1;
    const p = idle('floaty', f, i * 3);
    const base = pose(at[0] + out * (1 - k) * 260 + p.dx, at[1] + p.dy,
      p.rot * 3, 1);
    const r = 46 + rand(i + 7) * 30;
    return k <= 0 ? [] : [shape(`crowd${i}`, 'decor', ring(
      (['disc', 'block', 'wedge', 'hex'] as const)[i % 4] ?? 'disc', r),
    { fill: m.colour }, base), ...(eyesOn ? eyes(`crowd${i}`, base, r * 1.4,
      { turned: 0.8, away: out as -1 | 1, gaze: [out, 0] }, ink, f, i) : [])];
  });
}

export const FACE_FILES: Record<Face, string> = {
  serif: 'packages/logo-library/fonts/DMSerifDisplay-Regular.ttf',
  round: 'packages/logo-library/fonts/Poppins-Bold.ttf',
  condensed: 'packages/logo-library/fonts/BebasNeue-Regular.ttf',
  soft: 'tools/lib/site-fonts/fraunces-latin-600.woff2',
  grotesk: 'tools/lib/site-fonts/bricolage-latin-700.woff2',
  heavy: 'packages/logo-library/fonts/ArchivoBlack-Regular.ttf',
};
