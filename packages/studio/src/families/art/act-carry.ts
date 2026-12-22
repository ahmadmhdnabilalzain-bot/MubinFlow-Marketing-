// Act 2, the tension: one question, carried by hand from stranger to
// stranger, faster each time, leaving a tangle behind it.
import { crowd, character, eyes } from './cast';
import { along, bubble, hand, pressAt, sweat, trail, type Hop }
  from './carrier';
import { inOut, pose, ramp, shake, snap, lerp, clamp01, type Pt }
  from './geom';
import { words } from './items';
import { headline, setLines } from './typeact';
import { EDGES, castOf, stateAt, type Ctx, type Out } from './stage';
import type { Key } from './camera';

/** Where the question first appears. */
export const ASK: Pt = [540, 860];
/** Arrival frames, quickening, and who is visited. */
export const VISITS: [number, number][] = [[48, 0], [68, 1], [86, 3], [101, 2],
  [113, 1], [122, 0], [130, 2], [137, 3]];
export const FREEZE = 140;

export function hopsOf(c: Ctx): Hop[] {
  const who = castOf(c);
  return VISITS.map(([at, i], k) => {
    const h = who[i % who.length]!.h;
    const last = k ? VISITS[k - 1]![0] : 28;
    return { at, dur: Math.min(15, at - last), to: [h.x + h.away * -30,
      h.y - h.r - 10] as Pt };
  });
}

export const carryKeys = (c: Ctx, from: number): Key[] => [
  ...hopsOf(c).map((h, i): Key => ({ f: from + h.at, d: Math.min(12, h.dur),
    x: lerp(540, h.to[0], 0.32), y: lerp(960, h.to[1], 0.2),
    // closer and more tilted with every trip: it is getting to you
    z: 1.03 + i * 0.033, rot: (i % 2 ? 1 : -1) * (0.6 + i * 0.45) })),
  { f: from + c.len, d: 12, x: 540, y: 960, z: 1 }];

function room(c: Ctx, hops: Hop[]) {
  return castOf(c).flatMap(({ m, name, h }, i) => {
    const hits = hops.filter((x, k) => VISITS[k]![1] % c.d.cast.length === i
      && c.g >= x.at);
    const last = hits.at(-1)?.at ?? -99;
    const no = shake(c.g, last, 1.3, 6);
    const st = stateAt(h, { x: h.x + h.away * 34 * Math.abs(no),
      rot: no * 14, squash: 1 - 0.1 * Math.abs(shake(c.g, last, 1.8, 4)) });
    const q = c.g - last < 13 && c.g >= last ? [words(`q${i}`, 'fx', '?',
      { face: m.face, size: 260, fill: c.d.paper }, pose(h.x + h.away * 40,
        h.y - h.r * 0.75 - (c.g - last) * 5, h.away * 14,
        clamp01((c.g - last) / 4)))] : [];
    return [...character(`c${i}`, m, name, st, c.f, c.d.ground, i), ...q];
  });
}

export function carry(c: Ctx): Out {
  const hops = hopsOf(c);
  const at = along(ASK, hops, Math.min(c.g, FREEZE));
  const enter = snap(c.g, 0, 14);
  const grab: Pt = [at[0] + 130, at[1] + 50];
  const reach = inOut(c.g, 14, 14);
  const hx = lerp(960, grab[0], reach);
  const hy = lerp(1900, grab[1], reach);
  const tired = c.g > 100 ? Math.sin(c.g * 2.4) * (c.g - 100) / 9 : 0;
  const small = c.g > 30 ? 1 - 0.22 * ramp(c.g, 30, 14) : 1;
  const msg = bubble('ask', c.s.carry.message, c.s.carry.who, c.d.display,
    c.d.accent, c.d.ground, pose(at[0] + tired, at[1], shake(c.g, 0, 0.6, 8)
      * 8 + tired, (0.4 + 0.6 * enter) * small));
  return { world: [...crowd(c.d.cast, c.f, 1, EDGES, c.d.eyes, c.d.ground),
    ...trail(ASK, hops, c.g, c.d.accent), ...room(c, hops), ...msg,
    ...hand(c.d.carrier, [hx + tired, hy], Math.max(pressAt(hops, c.g),
      c.g >= 28 && c.g < 34 ? 1 : 0), c.d.paper, c.d.ground, c.f),
    ...sweat([hx, hy], c.g, 90, c.g > 120 ? 5 : 3, c.d.paper)],
  screen: headline('h-carry', setLines(c.s.carry.line, c.d.display), c.g,
    { at: 12, out: c.len - 7, face: c.d.display, ink: c.d.paper,
      accent: c.d.accent, strain: ramp(c.g, 70, 60) }) };
}
export { eyes };
