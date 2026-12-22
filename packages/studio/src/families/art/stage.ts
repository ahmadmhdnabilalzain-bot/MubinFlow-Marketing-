// What every act shares: the frame's context, where the cast stands and
// how each looks before and after it is introduced.
import type { Direction, Member, Script } from './types';
import type { Pt } from './geom';
import type { State } from './cast';

export interface Ctx { d: Direction; s: Script;
  /** the whole film's frame, and the act's own */
  f: number; g: number; len: number }

export interface Home { x: number; y: number; r: number; away: -1 | 1 }

/** Two columns, as far down as the frame goes: the lower third is used
 * and the headline keeps the top. */
export function homes(n: number): Home[] {
  const r = n > 4 ? 145 : 195;
  const rows = Math.ceil(n / 2);
  return Array.from({ length: n }, (_v, i) => {
    const alone = i === n - 1 && n % 2 === 1;
    const x = alone ? 540 : i % 2 ? 794 : 286;
    const y = 1055 + Math.floor(i / 2) * (rows > 2 ? 300 : 452)
      + (i % 2 ? 26 : 0);
    return { x, y, r, away: (i % 2 ? 1 : -1) as -1 | 1 };
  });
}

/** Small places round the edge for the rest of the crowd. */
export const EDGES: Pt[] = [[55, 830], [1028, 815], [30, 1340],
  [1052, 1360], [545, 1830], [75, 1840], [1015, 1845], [545, 1720]];

export const centreOfLock: Pt = [540, 1270];
export const LOCK_HALF = 390;

export const castOf = (c: Ctx): { m: Member; name: string; h: Home }[] => {
  const at = homes(c.d.cast.length);
  return c.d.cast.map((m, i) => ({ m, name: c.s.meet.systems[i] ?? '',
    h: at[i] as Home }));
};

export const stateAt = (h: Home, over: Partial<State> = {}): State => ({
  x: h.x, y: h.y, r: h.r, turned: 1, away: h.away,
  gaze: [h.away, 0], eyes: true, ...over });

export interface Out { world: import('./items').Item[];
  screen: import('./items').Item[] }
