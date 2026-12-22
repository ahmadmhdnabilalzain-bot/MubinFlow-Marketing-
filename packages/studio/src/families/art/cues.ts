// The sounds of the film, named by the frame the picture does the thing.
// The score is built from this list, so a hit cannot drift off its frame.
import { VISITS } from './act-carry';
import { LOCK_AT } from './act-join';
import { APP_AT, IN_AT, OUT_AT } from './act-cross';
import { nameAt } from './act-meet';
import { actsOf, type Act, type Direction } from './types';

export type Sfx = 'slam' | 'name' | 'pop' | 'message' | 'grab' | 'hop'
  | 'no' | 'turn' | 'riser' | 'hit' | 'pass' | 'answer' | 'step' | 'mark'
  | 'button' | 'wink';

export interface Cue { f: number; sfx: Sfx;
  /** which of several: the member, the line, the hop */ n?: number }

type Rel = [number, Sfx, number?];

const meet = (cast: number): Rel[] => [[0, 'slam'], [12, 'slam', 1],
  [24, 'slam', 2], ...Array.from({ length: cast }, (_v, i): Rel =>
    [nameAt(i), 'name', i]), [nameAt(cast), 'pop'],
  [nameAt(cast) + 6, 'pop', 1]];

const carry = (cast: number): Rel[] => [[0, 'message'], [12, 'slam'],
  [20, 'slam', 1], [28, 'grab'], ...VISITS.flatMap(([at, m], i): Rel[] =>
    [[at, 'hop', i], [at + 2, 'no', m % cast]])];

const join = (): Rel[] => [[6, 'turn'], [18, 'slam'], [26, 'slam', 1],
  [LOCK_AT - 45, 'riser'], [LOCK_AT, 'hit'], [LOCK_AT + 15, 'name']];

const cross = (): Rel[] => [[IN_AT, 'pass'], [OUT_AT, 'answer'],
  [10, 'slam'], [18, 'slam', 1], [APP_AT, 'step'], [APP_AT + 15, 'step', 1]];

const close = (): Rel[] => [[4, 'slam'], [12, 'slam', 1], [18, 'turn'],
  [26, 'mark'], [40, 'button'], [64, 'wink']];

/** Every cue of the film, in film frames, in order. */
export function cuesOf(d: Direction): Cue[] {
  const n = d.cast.length;
  const rel: Record<Act['name'], Rel[]> = { meet: meet(n), carry: carry(n),
    join: join(), cross: cross(), close: close() };
  return actsOf(d).flatMap((act) => rel[act.name]
    .filter(([f]) => f < act.frames)
    .map(([f, sfx, k]): Cue => ({ f: act.from + f, sfx,
      ...(k === undefined ? {} : { n: k }) })))
    .sort((a, b) => a.f - b.f);
}

/** The frame the music drops: the lock. */
export const dropFrame = (d: Direction): number =>
  cuesOf(d).find((c) => c.sfx === 'hit')?.f ?? 0;
