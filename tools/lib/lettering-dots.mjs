// The dots of a name (5bd): found by shape, turned to diamonds all
// together with no less air than the round dots had, and a drawing that
// mixes shapes or crowds its letter refused.
import './logo-tsx.mjs';
import { boxOf, contoursOf, dOf } from './lettering-face.mjs';

const { pathOf } = await import(new URL(
  '../../packages/vector-kit/src/paper.ts', import.meta.url).href);

const SAMPLES = 96;
/** The separate contours of path data. */
export const partsOf = (d) => {
  const p = pathOf(d);
  return p.children?.length ? [...p.children] : [p];
};
const around = (c) => Array.from({ length: SAMPLES }, (_, i) =>
  c.getPointAt(c.length * i / SAMPLES));
/** Inside another contour (a counter) or crossing it: not on its own.
 * A dot inside a bowl's box, but not its ink, is on its own. */
const joined = (c, o) => o.intersects(c) || (Math.abs(o.area)
  > Math.abs(c.area) && o.contains(c.getPointAt(0)));

/** The shortest blank between a contour and any other. */
export function gapOf(part, others) {
  const mine = around(part), a = part.bounds;
  let least = Infinity;
  for (const o of others) {
    // nothing in a box already farther than the best can be nearer
    const b = o.bounds;
    if (Math.hypot(Math.max(0, b.left - a.right, a.left - b.right),
      Math.max(0, b.top - a.bottom, a.top - b.bottom)) >= least) continue;
    for (const q of around(o)) {
      for (const p of mine) {
        least = Math.min(least, Math.hypot(p.x - q.x, p.y - q.y));
      }
    }
  }
  return least;
}

/** Four straight diagonal sides. */
const isDiamond = (c) => c.curves.length === 4 && c.curves.every((k) =>
  k.isStraight() && Math.abs(k.point1.x - k.point2.x) > 1
  && Math.abs(k.point1.y - k.point2.y) > 1);

/** Small, compact and on its own; a diamond of a dot's weight stands
 * wider than the dot did. */
function isMark(c, parts, cap) {
  const { width: w, height: h } = c.bounds;
  return Math.max(w, h) < cap * (isDiamond(c) ? 0.5 : 0.35)
    && w / h > 0.6 && w / h < 1.7
    && !parts.some((o) => o !== c && joined(c, o));
}
const solid = (c) => Math.abs(c.area) / c.bounds.width
  / c.bounds.height > 0.65;

/** What is wrong with the dots of `master` against the unchanged
 * `plain` drawing of the same name; `cap` is the face's capital. */
export function dotFaults(plain, master, cap) {
  const marks = (d) => {
    const parts = partsOf(d);
    const small = parts.filter((c) => isMark(c, parts, cap));
    return { parts, diamonds: small.filter(isDiamond),
      dots: small.filter((c) => !isDiamond(c) && solid(c)) };
  };
  const was = marks(plain), now = marks(master);
  if (!now.diamonds.length) return [];
  const out = [];
  if (now.dots.length) {
    out.push('one dot is changed and another left: every dot or none');
  }
  const air = (m, list) => Math.min(...list.map((c) =>
    gapOf(c, m.parts.filter((o) => o !== c))));
  if (was.dots.length
    && air(now, now.diamonds) < air(was, was.dots) * 0.98) {
    out.push('a changed dot crowds its letter: it has less air than the '
      + 'round dot had');
  }
  return out;
}

const diamondAt = (x, y, r) => [['M', x, y - r], ['L', x + r, y],
  ['L', x, y + r], ['L', x - r, y], ['Z']];

/** Every dot of the shaped glyphs as cmds, by glyph and contour. */
export function dotsOf(glyphs, cap) {
  const all = glyphs.flatMap((g, at) => contoursOf(g.cmds).map((c, k) =>
    ({ at, k, chars: g.chars, box: boxOf(c), part: pathOf(dOf(c)) })));
  const parts = all.map((x) => x.part);
  return all.filter((x) => isMark(x.part, parts, cap) && solid(x.part));
}

/** The glyphs with every dot a diamond, as near the dot's weight as the
 * air allows; null when even the smallest would crowd. */
export function diamonds(glyphs, cap) {
  const dots = dotsOf(glyphs, cap);
  if (!dots.length) return null;
  const rest = glyphs.flatMap((g, at) => contoursOf(g.cmds)
    .filter((_, k) => !dots.some((d) => d.at === at && d.k === k))
    .map((c) => ({ part: pathOf(dOf(c)), box: boxOf(c) })));
  const solidParts = [...rest.map((x) => x.part),
    ...dots.map((d) => d.part)];
  const was = dots.map((d) => gapOf(d.part,
    solidParts.filter((o) => o !== d.part)));
  // two dots side by side move apart by what their points gained
  const beside = (d) => {
    const mid = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
    const [x, y] = mid(d.box), w = d.box.x1 - d.box.x0;
    const near = dots.find((o) => o !== d && Math.abs(mid(o.box)[1] - y)
      < w / 2 && Math.abs(mid(o.box)[0] - x) < w * 2.5);
    return near ? Math.sign(x - mid(near.box)[0]) : 0;
  };
  for (let k = 0.92; k >= 0.64; k -= 0.04) {
    const made = dots.map((d) => {
      const { x0, x1, y0, y1 } = d.box;
      const r = Math.max(Math.sqrt((x1 - x0) * (y1 - y0) / 2) * k, 1);
      const x = (x0 + x1) / 2 + beside(d) * Math.max(r - (x1 - x0) / 2, 0);
      // grown away from the letter: the near point stays where it was
      const below = rest.every((o) => o.box.y0 > y0 || o.box.x1 < x0
        || o.box.x0 > x1);
      const cmds = diamondAt(x, below ? y1 - r : y0 + r, r);
      return { ...d, cmds, shape: pathOf(dOf(cmds)) };
    });
    const now = [...rest.map((x) => x.part), ...made.map((m) => m.shape)];
    if (made.every((m, i) => gapOf(m.shape, now.filter((o) => o !== m.shape))
      >= was[i] * 0.99)) {
      return glyphs.map((g, at) => ({ ...g, cmds: contoursOf(g.cmds)
        .flatMap((c, n) => made.find((m) => m.at === at && m.k === n)?.cmds
          ?? c) }));
    }
  }
  return null;
}
