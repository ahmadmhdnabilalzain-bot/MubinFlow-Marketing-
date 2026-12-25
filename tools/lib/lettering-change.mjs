// The changes code can make on a face's own outlines, one per name: an
// angled terminal cut, the name's own dot shape (every dot), a joined
// pair, one stroke shared by two stems, or a counter that echoes the
// symbol. Arabic keeps every dot in place and every join.
import { boxOf, contoursOf, isArabic } from './lettering-face.mjs';
import { diamonds, dotsOf, partsOf } from './lettering-dots.mjs';

const FLAT = 1;
/** A stem top sits this far (of cap height) under a round arch. */
const UNDER = 0.05;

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

/** The x of each crossing of a glyph's outline at height `y`. */
function crossings(cmds, y) {
  const xs = [];
  let at = null, start = null;
  for (const c of cmds) {
    const p = c[0] === 'Z' ? start : c.slice(-2);
    if (c[0] === 'M') start = p;
    else if (at && (at[1] - y) * (p[1] - y) < 0) {
      xs.push(at[0] + (p[0] - at[0]) * (y - at[1]) / (p[1] - at[1]));
    }
    at = p;
  }
  return xs.sort((a, b) => a - b);
}

/** A straight upright side of most of the x-height at `x`. */
function upright(cmds, x, xHeight) {
  let at = null, start = null;
  return cmds.some((c) => {
    const p = c[0] === 'Z' ? start : c.slice(-2);
    if (c[0] === 'M') start = p;
    const yes = at && c[0] !== 'M' && c[0] !== 'C' && c[0] !== 'Q'
      && Math.abs(at[0] - x) < 2
      && Math.abs(p[0] - x) < 2 && Math.abs(p[1] - at[1]) > xHeight * 0.8;
    at = p;
    return yes;
  });
}

/** Capitals that end, and begin, with a full stem and keep a shape of
 * their own without it: a stroke shared by any other pair loses a letter. */
const ENDS = new Set('HMN'), BEGINS = new Set('BDEFHKLMNPR');

/** How far the letters after `left` move in so that two plain stems of
 * one weight become one; null when they are not such a pair. */
function shared(left, right, { xHeight }) {
  if (!ENDS.has(left.chars) || !BEGINS.has(right.chars)) return null;
  const a = boxOf(left.cmds), b = boxOf(right.cmds);
  if (b.x0 - a.x1 > xHeight * 0.5 || !upright(left.cmds, a.x1, xHeight)
    || !upright(right.cmds, b.x0, xHeight)) return null;
  const l = crossings(left.cmds, -xHeight / 2);
  const r = crossings(right.cmds, -xHeight / 2);
  if (l.length < 2 || r.length < 2) return null;
  const mine = l.at(-1) - l.at(-2), its = r[1] - r[0];
  if (Math.abs(mine - its) > mine * 0.15) return null;
  return b.x0 - a.x1 + Math.min(mine, its);
}

/** The inside of a round letter: its largest contour held by another. */
function counterOf(cmds) {
  const all = contoursOf(cmds).map((c) => ({ c, box: boxOf(c) }));
  const area = ({ box }) => (box.x1 - box.x0) * (box.y1 - box.y0);
  return all.filter((i) => all.some((o) => o !== i && o.box.x0 < i.box.x0
    && o.box.x1 > i.box.x1 && o.box.y0 < i.box.y0 && o.box.y1 > i.box.y1))
    .sort((a, b) => area(b) - area(a))[0] ?? null;
}

/** What can be changed in this shaped name, in reading terms. `symbol`
 * is the path data of the route's symbol, when it has one. */
export function changesFor(name, shape, symbol) {
  const { glyphs, cap, face } = shape;
  const out = [];
  const add = (kind, letter, at, what, more = {}) => {
    const id = `${kind}-${at}`;
    if (!out.some((o) => o.id === id)) {
      out.push({ id, kind, letter, at, what, ...more });
    }
  };
  const dot = dotsOf(glyphs, cap)[0];
  const under = dot && letterUnder(glyphs, dot);
  if (under && diamonds(glyphs, cap)) {
    add('dot', under, 'all', 'every dot of the name is cut as a diamond, '
      + 'with the air the round dot had');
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
    const by = next && PLAIN.has(face) && !isArabic(name)
      ? shared(g, next, shape) : null;
    if (by) {
      add('stem', g.chars[0], at, `"${g.chars}${next.chars}" share one `
        + 'upright stroke', { by });
    }
    if (symbol && PLAIN.has(face) && /^[oO]$/.test(g.chars)
      && counterOf(g.cmds)) {
      add('counter', g.chars, at, `the inside of "${g.chars}" takes the `
        + 'shape of the symbol', { echo: symbol });
    }
  });
  return out;
}

const poly = (points) => [['M', ...points[0]],
  ...points.slice(1).map((p) => ['L', ...p]), ['Z']];

const moved = (cmds, dx) => cmds.map((c) => c.map((v, i) =>
  (i % 2 ? v + dx : v)));

/** The symbol's outline, fitted inside a counter's box. */
function fittedInto(symbol, box) {
  const [largest] = partsOf(symbol).sort((a, b) => Math.abs(b.area)
    - Math.abs(a.area));
  const k = 0.92 * Math.min((box.x1 - box.x0) / largest.bounds.width,
    (box.y1 - box.y0) / largest.bounds.height);
  const shape = largest.clone();
  shape.scale(k);
  shape.position.x = (box.x0 + box.x1) / 2;
  shape.position.y = (box.y0 + box.y1) / 2;
  return shape.pathData;
}

/** { glyphs, add, cut }: the glyphs after the change, with a shape to
 * unite into them or to cut away (commands, or path data). */
export function applied(change, shape) {
  const { glyphs, cap, xHeight } = shape;
  if (!change) return { glyphs };
  if (change.kind === 'dot') return { glyphs: diamonds(glyphs, cap) };
  const g = glyphs[change.at];
  if (change.kind === 'stem') {
    return { glyphs: glyphs.map((o, i) => (i > change.at
      ? { ...o, cmds: moved(o.cmds, -change.by) } : o)) };
  }
  if (change.kind === 'counter') {
    const hole = counterOf(g.cmds);
    return { glyphs, add: hole.c, cut: fittedInto(change.echo, hole.box) };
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
