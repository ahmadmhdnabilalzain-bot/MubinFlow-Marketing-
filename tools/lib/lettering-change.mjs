// The changes code can make on a face's own outlines, one per name: an
// angled terminal cut, the name's own dot shape, or a joined pair.
// Arabic keeps every dot in place and every join.
import { boxOf, contoursOf, isArabic } from './lettering-face.mjs';

const FLAT = 1;
/** A stem top sits this far (of cap height) under a round arch. */
const UNDER = 0.05;
const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1
  && b.y0 < a.y1;

/** Small separate contours: the dots of i, j and the Arabic letters. */
export function dotsOf(glyphs, cap) {
  const all = glyphs.flatMap((g, at) => contoursOf(g.cmds)
    .map((c, k) => ({ at, k, chars: g.chars, box: boxOf(c) })));
  return all.filter((d) => {
    const w = d.box.x1 - d.box.x0, h = d.box.y1 - d.box.y0;
    return w > 0 && Math.max(w, h) < cap * 0.35 && w / h > 0.6
      && w / h < 1.7 && !all.some((o) => o !== d && overlaps(o.box, d.box));
  });
}

/** The flat top of a glyph: [x from, x to, y], or null. */
function flatTop(cmds, cap) {
  const top = boxOf(cmds).y0;
  let at = null;
  for (const c of cmds) {
    const p = c[0] === 'Z' ? null : c.slice(-2);
    if (at && c[0] === 'L' && at[1] - top < cap * UNDER
      && Math.abs(p[1] - at[1]) < FLAT
      && Math.abs(p[0] - at[0]) > cap * 0.08) {
      return [Math.min(at[0], p[0]), Math.max(at[0], p[0]), at[1]];
    }
    at = p;
  }
  return null;
}

/** A dot may be its own glyph: its letter is the one it sits over. */
function letterUnder(glyphs, dot) {
  const x = (dot.box.x0 + dot.box.x1) / 2;
  const holds = glyphs.filter((g) => g.chars).map((g) => {
    const b = boxOf(g.cmds);
    return { g, far: Math.max(b.x0 - x, x - b.x1, 0) };
  }).sort((a, b) => a.far - b.far);
  return holds[0]?.g.chars[0];
}

const CROSSED = new Set(['t', 'f']);
/** Letters whose top is a single stem, and the faces with plain stems:
 * a cut elsewhere (a bar, a serif) reads as damage. */
const STEMS = new Set([...'bdhklmnprtLHKIT']);
const PLAIN = new Set(['inter', 'poppins', 'archivo', 'bebas']);

/** Whether blank paper shows between two letters at the crossbar. */
function apart(left, right, shape) {
  const { xHeight, cap } = shape;
  const band = (cmds, pick) => {
    const xs = [];
    for (const c of cmds) {
      for (let i = 1; i < c.length; i += 2) {
        if (Math.abs(c[i + 1] + xHeight) < cap * 0.16) xs.push(c[i]);
      }
    }
    return xs.length ? pick(...xs) : null;
  };
  const a = band(left.cmds, Math.max), b = band(right.cmds, Math.min);
  return a !== null && b !== null && b - a > cap * 0.03;
}

/** What can be changed in this shaped name, in reading terms. */
export function changesFor(name, shape) {
  const { glyphs, cap, face } = shape;
  const out = [];
  const add = (kind, letter, at, what) => {
    const id = `${kind}-${at}`;
    if (!out.some((o) => o.id === id)) out.push({ id, kind, letter, at, what });
  };
  for (const d of dotsOf(glyphs, cap)) {
    const letter = letterUnder(glyphs, d);
    if (!letter) continue;
    add('dot', letter, d.at, `the dot of "${letter}" is cut as a `
      + 'diamond of the same weight, in the same place');
  }
  glyphs.forEach((g, at) => {
    const tall = isArabic(name) ? /[اأإآلط]/.test(g.chars)
      : PLAIN.has(face) && STEMS.has(g.chars);
    if (tall && flatTop(g.cmds, cap)) {
      add('cut', g.chars[0], at, `the top of "${g.chars[0]}" ends in an `
        + 'angled cut');
    }
    const next = glyphs[at + 1];
    if (next && CROSSED.has(g.chars) && CROSSED.has(next.chars)
      && apart(g, next, shape)) {
      add('join', g.chars, at, `"${g.chars}${next.chars}" share one `
        + 'crossbar');
    }
  });
  return out;
}

const poly = (points) => [['M', ...points[0]],
  ...points.slice(1).map((p) => ['L', ...p]), ['Z']];

function diamond(box) {
  const x = (box.x0 + box.x1) / 2, y = (box.y0 + box.y1) / 2;
  const r = Math.sqrt((box.x1 - box.x0) * (box.y1 - box.y0) / 2);
  return poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]]);
}

/** { glyphs, add, cut }: the glyphs after the change, with a shape to
 * unite into them or to cut away. */
export function applied(change, shape) {
  const { glyphs, cap, xHeight } = shape;
  if (!change) return { glyphs };
  const g = glyphs[change.at];
  if (change.kind === 'dot') {
    const dots = dotsOf(glyphs, cap).filter((d) => d.at === change.at);
    const cmds = contoursOf(g.cmds).flatMap((c, k) =>
      (dots.some((d) => d.k === k) ? diamond(boxOf(c)) : c));
    return { glyphs: glyphs.map((o, i) => (i === change.at
      ? { ...o, cmds } : o)) };
  }
  if (change.kind === 'cut') {
    const [a, b, top] = flatTop(g.cmds, cap);
    const deep = Math.min((b - a) * 0.6, cap * 0.16);
    return { glyphs, cut: poly([[a, top - 2], [b + 2, top - 2],
      [b + 2, top + deep], [b, top + deep]]) };
  }
  const left = boxOf(g.cmds), right = boxOf(glyphs[change.at + 1].cmds);
  const y = -xHeight, thick = cap * 0.11;
  const mid = (box) => (box.x0 + box.x1) / 2;
  return { glyphs, add: poly([[mid(left), y], [mid(right), y],
    [mid(right), y + thick], [mid(left), y + thick]]) };
}
