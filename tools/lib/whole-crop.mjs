// A crop of an app screen that never slices a card, a field or a line of
// text: each edge moves to the nearest empty line of the picture itself.
// Seats and fixed shares guess an edge; this measures it (22 December: a
// creative director returned slides cut through the middle of a card).
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
// a pale card on a pale page differs by about ten levels of grey
const STEP = 3;
const RANGE = 7;
const ROUNDS = 5;
const PAD = 32; // empty pixels kept outside what the crop shows
// how far an edge may move, as a share of the crop: far to show the
// whole of a card, little to drop the part of one
const MORE = 2;
const LESS = 0.3;

async function grey(file) {
  const { data, info } = await sharp(file).removeAlpha().grayscale().raw()
    .toBuffer({ resolveWithObject: true });
  return { W: info.width, H: info.height,
    at: (x, y) => data[(y * info.width + x) * info.channels] };
}

/** Is the line empty from `a` to `b`: one even tone, nothing crossing? */
function quiet(at, a, b) {
  let low = 255, high = 0, was = at(a);
  for (let i = a; i < b; i++) {
    const v = at(i);
    if (Math.abs(v - was) > STEP) return false;
    low = Math.min(low, v);
    high = Math.max(high, v);
    if (high - low > RANGE) return false;
    was = v;
  }
  return true;
}

/** The empty line that completes what the edge at `from` cuts, or null.
 * `out` is the direction that shows more; a thin slice of something new
 * is dropped instead. The picture's own border is always a whole edge. */
function nearest(empty, from, out, size, end) {
  if (from <= 0 || from >= end) return from;
  const seek = (way, most) => {
    for (let d = 0; d <= most; d++) {
      const i = from + d * way;
      if (i <= 0 || i >= end) return way === out ? { i, d } : null;
      if (empty(i)) return { i, d };
    }
    return null;
  };
  const less = seek(-out, size * LESS);
  const more = seek(out, Math.max(size * MORE, end / 4));
  if (!more || !less) return (more ?? less)?.i ?? null;
  // more was already shown than is left to show, or a slice to drop
  return less.d * 4 < more.d ? less.i : more.i;
}

/** Leaves room between what is shown and the edge, inside the gap. */
function roomy(empty, i, out, end) {
  let inner = i;
  while (inner - out > 0 && inner - out < end && empty(inner - out)
    && Math.abs(inner - i) < PAD) inner -= out;
  let edge = i;
  while (Math.abs(edge - inner) < PAD && edge + out > 0
    && edge + out < end && empty(edge + out)) edge += out;
  return edge;
}

/** `box` ({ left, top, width, height } in the file's pixels) with every
 * edge in an empty place, as near as the picture allows, or null when no
 * whole part of the screen lies about there. */
export async function wholeCrop(file, box) {
  const { W, H, at } = await grey(file);
  const e = { x0: box.left, y0: box.top, x1: Math.min(W, box.left
    + box.width), y1: Math.min(H, box.top + box.height) };
  const row = (y) => quiet((x) => at(x, y), e.x0, e.x1);
  const column = (x) => quiet((y) => at(x, y), e.y0, e.y1);
  const edges = [['y0', row, -1, box.height, H], ['y1', row, 1, box.height,
    H], ['x0', column, -1, box.width, W], ['x1', column, 1, box.width, W]];
  const whole = ([k, empty, , , end]) => e[k] <= 0 || e[k] >= end
    || empty(e[k]);
  for (let round = 0; round < ROUNDS; round++) {
    for (const [k, empty, out, size, end] of edges) {
      const i = nearest(empty, e[k], out, size, end);
      if (i !== null) e[k] = i <= 0 || i >= end ? Math.min(Math.max(i, 0),
        end) : roomy(empty, i, out, end);
    }
    if (edges.every(whole)) break;
  }
  if (!edges.every(whole)) return null;
  return { left: e.x0, top: e.y0, width: e.x1 - e.x0, height: e.y1 - e.y0 };
}

const RULE = 0.7; // a line between rows runs most of the way across
const NEAR = 6; // and is thinner than this
const FULL = 0.8; // a card's own edge runs most of the way across

/** When `box` holds one card and the page round it, the card alone:
 * { left, top, width, height, radius }, else null. A card shown with its
 * page would stand as a box inside a box. */
export async function oneCard(file, box) {
  const { at } = await grey(file);
  const [x1, y1] = [box.left + box.width, box.top + box.height];
  const page = at(box.left, box.top);
  const other = (x, y) => Math.abs(at(x, y) - page) > STEP;
  // the first line inwards that is not all page must be a card's edge
  const first = (from, way, end, a, b, hit) => {
    for (let i = from; i !== end; i += way) {
      let n = 0, from1 = -1, to = -1;
      for (let k = a; k < b; k++) if (hit(k, i)) {
        n += 1;
        if (from1 < 0) from1 = k;
        to = k;
      }
      // an edge with the page showing through it is two cards' edges
      if (n) return { i, n: n === to - from1 + 1 ? n : 0 };
    }
    return null;
  };
  const row = (x, y) => other(x, y);
  const col = (y, x) => other(x, y);
  const t = first(box.top, 1, y1, box.left, x1, row);
  const b = first(y1 - 1, -1, box.top, box.left, x1, row);
  const l = first(box.left, 1, x1, box.top, y1, col);
  const r = first(x1 - 1, -1, box.left, box.top, y1, col);
  if (!t || !b || !l || !r) return null;
  const width = r.i - l.i + 1, height = b.i - t.i + 1;
  if (Math.min(t.n, b.n) < width * FULL || Math.min(l.n, r.n)
    < height * FULL) return null;
  return { left: l.i, top: t.i, width, height,
    radius: Math.round((width - t.n) / 2) };
}

/** The lowest line that parts two rows of a list, above `most` pixels of
 * the box's height: { ...box } ending on it, or null when it has none. */
export async function rowsOf(file, box, most) {
  const { at } = await grey(file);
  const [x1, need] = [box.left + box.width, box.width * RULE];
  for (let y = box.top + Math.floor(most); y > box.top + most / 3; y--) {
    let n = 0;
    for (let x = box.left; x < x1; x++) {
      const v = at(x, y);
      if (Math.abs(v - at(x, y - NEAR)) > STEP
        && Math.abs(v - at(x, y + NEAR)) > STEP) n += 1;
    }
    if (n >= need) return { ...box, height: y - NEAR - box.top };
  }
  return null;
}

export const sizeOf = async (file) => {
  const { width, height } = await sharp(file).metadata();
  return { width, height };
};
