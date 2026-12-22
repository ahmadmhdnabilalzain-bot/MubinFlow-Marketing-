// Act 1, the hook: strangers in one room, backs turned. The camera
// starts too close on one of them and pulls out; each says its name in
// its own manner.
import { crowd, character } from './cast';
import { pose, ramp, snap, clamp01 } from './geom';
import { circle, shape, words } from './items';
import { headline, setLines } from './typeact';
import { EDGES, castOf, stateAt, type Ctx, type Out } from './stage';
import type { Key } from './camera';

export const meetKeys = (c: Ctx): Key[] => {
  const hero = castOf(c)[1] ?? castOf(c)[0];
  const h = hero!.h;
  return [{ f: 0, x: h.x - 55, y: h.y - 62, z: 2.55, rot: -9 },
    { f: 50, d: 40, x: 540, y: 960, z: 1 }];
};

/** Frames each one has its moment: on the beat, after the pull-out. */
export const nameAt = (i: number): number => 45 + i * 15;

export function meet(c: Ctx): Out {
  const who = castOf(c);
  const world = who.flatMap(({ m, name, h }, i) => {
    const hit = snap(c.g, nameAt(i), 12);
    const pulse = c.g >= nameAt(i) ? 1 - clamp01((c.g - nameAt(i)) / 14) : 0;
    const turned = i === 1 ? 0.75 + 0.25 * ramp(c.g, 16, 14)
      : ramp(c.g, 20 + i * 6, 14);
    const squash = 1 + 0.14 * pulse * Math.sin(c.g - nameAt(i));
    const st = stateAt(h, { turned, gaze: [h.away, 0], squash });
    const burst = pulse > 0 && pulse < 1 ? [shape(`burst${i}`, 'fx',
      circle(h.r * (1.05 + 0.5 * (1 - pulse)), 48), { stroke: m.colour,
        sw: 16 * pulse, opacity: pulse }, pose(h.x, h.y))] : [];
    return [...burst, ...character(`c${i}`, m, name, { ...st,
      r: h.r * (0.93 + 0.07 * hit) }, c.f, c.d.ground, i)];
  });
  const more = nameAt(who.length);
  const lines = setLines(c.s.meet.line, c.d.display);
  return { world: [...crowd(c.d.cast, c.f, ramp(c.g, more, 26), EDGES,
    c.d.eyes, c.d.ground), ...world], screen: [
    ...headline('h-meet', lines, c.g, { at: -5, out: c.len - 7, beat: 12,
      face: c.d.display, ink: c.d.paper, accent: c.d.accent }),
    ...moreTag(c, more)] };
}

function moreTag(c: Ctx, at: number) {
  if (c.g < at + 6 || c.g > c.len - 2) return [];
  const k = snap(c.g, at + 6, 12);
  return [words('more', 'type', c.s.meet.more, { face: c.d.display,
    size: 66, fill: c.d.paper, opacity: clamp01(k) },
  pose(540, 800, -3, 1.4 - 0.4 * k))];
}
