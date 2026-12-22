// The film: a pure function of the direction, the approved words and a
// frame. One camera runs through every act; the world moves under it and
// the headlines stay in their own space.
import { cameraAt, through, type Key } from './camera';
import { close, closeKeys } from './act-close';
import { carry, carryKeys } from './act-carry';
import { cross, crossKeys } from './act-cross';
import { join, joinKeys } from './act-join';
import { meet, meetKeys } from './act-meet';
import { shape, type Item } from './items';
import type { Ctx, Out } from './stage';
import { actsOf, type Act, type Direction, type Script } from './types';

export interface Film { d: Direction; s: Script; wordmark?: string;
  /** Draw one layer only: the composition sets them at two depths. */
  only?: 'ground' | 'cast' }

const ctx = (film: Film, act: Act, f: number): Ctx => ({ d: film.d,
  s: film.s, f, g: f - act.from, len: act.frames });

export function cameraKeys(film: Film): Key[] {
  const [a, b, j, x, z] = actsOf(film.d) as [Act, Act, Act, Act, Act];
  const c = (act: Act) => ctx(film, act, act.from);
  return [...meetKeys(c(a)), ...carryKeys(c(b), b.from), ...joinKeys(j.from),
    ...crossKeys(x.from), ...closeKeys(z.from)];
}

export const actAt = (d: Direction, f: number): Act => {
  const acts = actsOf(d);
  return [...acts].reverse().find((a) => f >= a.from) ?? acts[0]!;
};

function play(film: Film, act: Act, f: number): Out {
  const c = ctx(film, act, f);
  if (act.name === 'meet') return meet(c);
  if (act.name === 'carry') return carry(c);
  if (act.name === 'join') return join(c);
  if (act.name === 'cross') return cross(c);
  return close(c, film.wordmark ?? '');
}

const ground = (colour: string): Item => shape('ground', 'ground',
  [[0, 0], [1080, 0], [1080, 1920], [0, 1920]], { fill: colour });

export function frameAt(film: Film, f: number): Item[] {
  if (film.only === 'ground') return [ground(film.d.ground)];
  const act = actAt(film.d, f);
  const out = play(film, act, f);
  const cam = cameraAt(cameraKeys(film), f);
  const under = film.only === 'cast' ? [] : [ground(film.d.ground)];
  return [...under, ...through(cam, out.world), ...out.screen];
}
