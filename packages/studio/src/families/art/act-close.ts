// Act 5, the close: the form draws itself into the wordmark it became,
// and the thing itself looks up from below and winks.
import { character, eyes } from './cast';
import { APP_X, APP_Y } from './act-cross';
import { app } from './app';
import { accel, clamp01, inOut, lerp, pose, ramp, snap, type Pt }
  from './geom';
import { picture, roundRect, shape, words, type Item } from './items';
import { piece } from './lock';
import { textWidth } from './widths';
import { setLines, headline } from './typeact';
import { castOf, centreOfLock, LOCK_HALF, type Ctx, type Out }
  from './stage';
import type { Key } from './camera';

export const closeKeys = (from: number): Key[] => [
  { f: from + 20, d: 20, x: 540, y: 960, z: 1 }];

/** The form, sinking to the foot of the frame and growing: it is what
 * stays looking up at its own name. */
function sunk(c: Ctx): Item[] {
  const who = castOf(c);
  const t = inOut(c.g, 8, 22);
  const y = lerp(centreOfLock[1], 1560, t);
  const half = lerp(LOCK_HALF, 230, t);
  const bob = Math.sin(c.g / 9) * 14;
  const parts = who.flatMap(({ m, name, h }, i) => {
    const p = piece(c.d.lock, m, i, who.length, h.r, [540, y + bob], half, 1);
    return character(`c${i}`, m, name, { x: p.x, y: p.y, r: half * 0.41,
      turned: 0, away: h.away, gaze: [0, 0], eyes: false, rot: 0,
      bare: ramp(c.g, 10, 14)
    }, c.f, c.d.ground, i, p.outline);
  });
  const wink = c.d.eyes && c.g > 62 && c.g < 72;
  const look: Pt = [0, c.g > 34 ? -1 : 0.3];
  const face = c.d.eyes ? eyes('one', pose(540, y + bob - half * 0.2 * t + 130
    * (1 - t)), 330, { turned: 0, away: 1, gaze: look }, c.d.ground, c.f, 3)
    : [];
  return [...parts, ...(wink ? face.filter((x) => !x.id.includes('p1')
    && !x.id.includes('w1')) : face), ...(wink ? [shape('wink', 'character',
    roundRect(84, 18, 9), { fill: c.d.ground }, pose(603, y + bob - half
      * 0.2 - 145))] : [])];
}

function mark(c: Ctx, wordmark: string): Item[] {
  const k = snap(c.g, 18, 18);
  if (c.g < 18) return [];
  const bars = castOf(c).map(({ m }, i) => {
    // each colour leaves the form and stretches into the name
    const up = inOut(c.g, 16 + i * 2, 14);
    return shape(`bar${i}`, 'fx', roundRect(900, 40, 20), { fill: m.colour,
      opacity: ramp(c.g, 16 + i * 2, 3) * (1 - ramp(c.g, 30 + i, 8)) },
    pose(540, lerp(1560, 790 + i * 40, up), 0, 0.15 + 0.85 * up, 1));
  });
  const src = `data:image/svg+xml;charset=utf-8,${
    encodeURIComponent(wordmark)}`;
  // a client with no wordmark file gets its name, fitted to the frame
  const size = Math.min(150, 85000 / textWidth(c.s.close.brand,
    c.d.display, 100));
  const art = wordmark ? picture('mark', src, 780, 120, pose(540, 850, 0,
    0.9 + 0.1 * k), clamp01((c.g - 26) / 6)) : words('mark', 'type',
    c.s.close.brand, { face: c.d.display, size, fill: c.d.paper,
      opacity: clamp01((c.g - 26) / 6) }, pose(540, 900, 0, 0.9 + 0.1 * k));
  return [...bars, art];
}

function action(c: Ctx): Item[] {
  if (!c.s.close.action || c.g < 40) return [];
  const k = snap(c.g, 40, 16);
  const size = 60;
  const w = textWidth(c.s.close.action, c.d.display, size) + 140;
  const beat = 1 + 0.025 * Math.max(0, Math.sin((c.g - 40) / 5));
  const m = pose(540, 1140, 0, (0.6 + 0.4 * k) * beat);
  return [shape('pill', 'type', roundRect(w, 134, 67), { fill: c.d.accent,
    opacity: clamp01(k) }, m), words('action', 'type', c.s.close.action,
    { face: c.d.display, size, fill: c.d.ground, opacity: clamp01(k) },
    pose(540, 1140 + size * 0.34, 0, (0.6 + 0.4 * k) * beat))];
}

export function close(c: Ctx, wordmark: string): Out {
  const gone = accel(c.g, 0, 12);
  const old = c.g < 12 ? app({ paper: c.d.paper, ink: c.d.ground,
    accent: c.d.accent, face: c.d.display }, c.s.cross.title,
  c.s.cross.steps, APP_X, APP_Y, 200, 50).map((it) => ({ ...it,
    opacity: it.opacity * (1 - gone) })) : [];
  const product = c.g >= 30 ? [words('product', 'type', c.s.close.product,
    { face: c.d.display, size: 62, fill: c.d.paper,
      opacity: ramp(c.g, 30, 10) }, pose(540, 1010 + (1 - ramp(c.g, 30, 14))
      * 40))] : [];
  return { world: [...old, ...sunk(c)], screen: [
    ...headline('h-close', setLines(c.s.close.line, c.d.display, 230), c.g,
      { at: 4, out: 999, face: c.d.display, ink: c.d.paper,
        accent: c.d.accent }),
    ...mark(c, wordmark), ...product, ...action(c)] };
}
