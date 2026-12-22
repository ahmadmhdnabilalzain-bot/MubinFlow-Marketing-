// Act 3, the turn: they face each other, draw breath, and lock into one
// form with one hit.
import { character, crowd, eyes } from './cast';
import { trail } from './carrier';
import { accel, clamp01, inOut, pose, ramp, snap, lerp, type Pt }
  from './geom';
import { impact, piece } from './lock';
import { headline, nameOf, setLines } from './typeact';
import { ASK, FREEZE, hopsOf } from './act-carry';
import { EDGES, LOCK_HALF, castOf, centreOfLock, stateAt,
  type Ctx, type Out } from './stage';
import type { Key } from './camera';

/** The frame, in the act, on which they lock: a bar line. */
export const LOCK_AT = 60;

export const joinKeys = (from: number): Key[] => [
  { f: from + LOCK_AT - 12, d: 24, x: 540, y: 1020, z: 0.95 },
  { f: from + LOCK_AT, d: 6, x: 540, y: 1000, z: 1.14 },
  { f: from + LOCK_AT + 30, d: 24, x: 540, y: 960, z: 1 }];

function pieces(c: Ctx) {
  const who = castOf(c);
  return who.flatMap(({ m, name, h }, i) => {
    const face = 1 - ramp(c.g, 6 + i * 4, 12);
    const back = inOut(c.g, 28, 16) * (1 - accel(c.g, LOCK_AT - 14, 14));
    const rush = accel(c.g, LOCK_AT - 14, 14);
    const t = ramp(c.g, LOCK_AT - 8, 10);
    const to = piece(c.d.lock, m, i, who.length, h.r, centreOfLock,
      LOCK_HALF, t);
    const dx = (h.x - centreOfLock[0]) * 0.16 * back;
    const dy = (h.y - centreOfLock[1]) * 0.16 * back;
    const gaze: Pt = [Math.sign(540 - h.x), Math.sign(1270 - h.y) * 0.8];
    const after = c.g - LOCK_AT;
    const punch = after >= 0 ? 1 + 0.07 * Math.exp(-after / 5)
      * Math.cos(after / 2) : 1;
    return character(`c${i}`, m, name, stateAt(h, {
      x: lerp(h.x + dx, to.x, rush), y: lerp(h.y + dy, to.y, rush),
      turned: face, gaze: face > 0.5 ? [h.away, 0] : gaze,
      eyes: c.d.eyes && c.g < LOCK_AT - 6, squash: punch,
      // nested rings have no room for names: they give them up
      bare: c.d.lock === 'rings' ? t : 0,
      r: lerp(h.r, LOCK_HALF * 0.41, t) }), c.f, c.d.ground, i,
    t > 0 ? to.outline : undefined);
  });
}

/** The one pair of eyes of the thing they became. */
function oneFace(c: Ctx) {
  if (!c.d.eyes || c.g < LOCK_AT + 8) return [];
  const k = snap(c.g, LOCK_AT + 8, 12);
  const look: Pt = c.g > c.len - 18 ? [-1, 0] : [0, 0.3];
  return eyes('one', pose(centreOfLock[0], centreOfLock[1] + 130 * k, 0, k),
    300, { turned: 0, away: 1, gaze: look }, c.d.ground, c.f, 3);
}

/** The question waits, small, while they turn to it. */
function waiting(c: Ctx) {
  const hops = hopsOf(c);
  return trail(ASK, hops, FREEZE, c.d.accent, 1 - ramp(c.g, 6, 14));
}

export function join(c: Ctx): Out {
  const named = snap(c.g, LOCK_AT + 15, 14);
  return { world: [...crowd(c.d.cast, c.f, 1 - 0.6 * ramp(c.g, 30, 20),
    EDGES, c.d.eyes, c.d.ground), ...waiting(c), ...pieces(c),
  ...oneFace(c), ...impact(c.f, c.f - c.g + LOCK_AT, centreOfLock,
    LOCK_HALF, c.d.paper)], screen: [
    ...headline('h-join', setLines(c.s.join.line, c.d.display), c.g,
      { at: 18, out: c.len - 7, face: c.d.display, ink: c.d.paper,
        accent: c.d.accent }),
    ...(c.g >= LOCK_AT + 15 ? nameOf(c, clamp01(named),
      named) : [])] };
}
