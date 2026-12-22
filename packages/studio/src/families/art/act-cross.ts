// Act 4, the payoff: the question crosses the one form in one straight
// line and comes out as an answer in the client's own app.
import { app } from './app';
import { bubble } from './carrier';
import { character, eyes } from './cast';
import { inOut, lerp, pose, ramp, shake, type Pt } from './geom';
import { shape } from './items';
import { piece } from './lock';
import { headline, nameOf, setLines } from './typeact';
import { LOCK_HALF, castOf, centreOfLock, type Ctx, type Out }
  from './stage';
import type { Key } from './camera';

/** Where the app stands: one room further along. */
export const APP_X = 1900;
export const APP_Y = 1250;
/** The question enters, reaches the form and leaves it, on beats. */
export const IN_AT = 4;
export const OUT_AT = 28;
/** The answer stands clear of the form, then goes into the app. */
export const HOME_AT = 52;
export const APP_AT = HOME_AT + 10;

export const crossKeys = (from: number): Key[] => [
  { f: from + 10, d: 10, x: 540, y: 960, z: 1.04 },
  { f: from + 42, d: 14, x: 900, y: 960, z: 1 },
  { f: from + 68, d: 18, x: APP_X, y: 960, z: 1 }];

function form(c: Ctx) {
  const who = castOf(c);
  const hit = shake(c.g, (IN_AT + OUT_AT) / 2, 0.8, 7);
  return who.flatMap(({ m, name, h }, i) => {
    const p = piece(c.d.lock, m, i, who.length, h.r, centreOfLock,
      LOCK_HALF, 1);
    return character(`c${i}`, m, name, { x: p.x, y: p.y, r: LOCK_HALF * 0.41,
      turned: 0, away: h.away, gaze: [0, 0], eyes: false,
      squash: 1 + 0.05 * hit, rot: 0,
      bare: c.d.lock === 'rings' ? 1 : 0 }, c.f, c.d.ground, i, p.outline);
  });
}

/** The one straight line, drawn behind the question as it goes. */
function line(c: Ctx, x: number) {
  const y = centreOfLock[1];
  const end = Math.min(x, APP_X - 420);
  if (c.g < IN_AT || end <= -200) return [];
  return [shape('straight', 'decor', [[-200, y - 26], [end, y - 26],
    [end, y + 26], [-200, y + 26]], { fill: c.d.accent, stroke: c.d.ground,
    sw: 10 })];
}

function question(c: Ctx) {
  // in from the left, a breath on the form, then out and into the app
  const x = c.g < OUT_AT ? lerp(-260, 540, inOut(c.g, IN_AT, 16))
    : lerp(lerp(540, 1150, inOut(c.g, OUT_AT, 12)), APP_X,
      inOut(c.g, HOME_AT, 16));
  const y = centreOfLock[1];
  const inside = Math.abs(x - 540) < 300;
  const flat = ramp(c.g, HOME_AT + 10, 8);
  if (c.g < IN_AT || flat >= 1) return { x, items: [] };
  const answered = x > 800;
  return { x, items: bubble('q', answered ? c.s.cross.steps.at(-1) ?? ''
    : c.s.carry.message, answered ? c.s.cross.title : c.s.carry.who,
  c.d.display, answered ? c.d.paper : c.d.accent, c.d.ground,
  pose(x, y, 0, (inside ? 0.68 : 0.85) * (1 - flat), 0.85 * (1 - flat))) };
}

export function cross(c: Ctx): Out {
  const q = question(c);
  const look: Pt = [q.x < 540 ? -1 : 1, 0];
  const face = c.d.eyes ? eyes('one', pose(centreOfLock[0],
    centreOfLock[1] + 130), 300, { turned: 0, away: 1, gaze: look },
  c.d.ground, c.f, 3) : [];
  const k = { paper: c.d.paper, ink: c.d.ground, accent: c.d.accent,
    face: c.d.display };
  // the line is drawn over the form: it is seen to cross it
  return { world: [...form(c), ...line(c, q.x), ...face, ...q.items,
    ...(c.g > 20 ? app(k, c.s.cross.title, c.s.cross.steps, APP_X, APP_Y,
      c.g, APP_AT) : [])], screen: [
    ...headline('h-cross', setLines(c.s.cross.line, c.d.display), c.g,
      { at: 10, out: c.len - 7, face: c.d.display, ink: c.d.paper,
        accent: c.d.accent }),
    ...(c.g < 15 ? nameOf(c, 1 - ramp(c.g, 6, 8), 1) : [])] };
}
