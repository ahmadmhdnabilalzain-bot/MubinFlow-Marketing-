// A phone screen is a column of cards and rows. This finds the places
// where it may be cut: the page between two cards, and the thin line
// between two rows of a list. A crop asked for by eye is moved to the
// nearest of them, so it can never cut a card or a line of text, and a
// designer is never sent back over an edge.
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const STEP = 3; // a pale card on a pale page differs by about ten
const GAP = 20; // the page between two cards is at least this high
const RULE = 0.7; // a line between rows runs most of the way across
const NEAR = 6; // and is thinner than this
const CORNER = 40; // the roundest corner of a field
const SIDE = 50; // past that corner, where its side runs straight
const LINE = 90; // a lone line, such as a heading, is no taller than this
const PAD = 32; // of the page, kept round what is shown

/** Whether a picture is a phone's: a column to be cut across only. */
export const isColumn = (W, H) => H > W * 1.8;

async function scan(file) {
  const { data, info } = await sharp(file).removeAlpha().grayscale().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: c } = info;
  return { W, H, at: (x, y) => data[(y * W + x) * c] };
}

const even = ({ W, at }, y) => {
  const v = at(0, y);
  for (let x = 1; x < W; x++) {
    if (Math.abs(at(x, y) - v) > STEP) return false;
  }
  return true;
};

/** Whether the line is the edge of a field: a thin line runs up or down
 * from its end, just outside it where the corner is round. */
function boxed({ H, at }, left, y) {
  return [y - SIDE, y + SIDE].some((row) => {
    if (row < 0 || row >= H) return false;
    for (let x = Math.max(NEAR, left - CORNER); x < left + 2; x++) {
      const [v, out, inside] = [at(x, row), at(x - NEAR, row),
        at(x + NEAR, row)];
      if (Math.abs(v - out) > STEP && Math.abs(v - inside) > STEP
        && Math.abs(out - inside) <= STEP) return true;
    }
    return false;
  });
}

function isRule({ W, H, at }, y) {
  if (y < NEAR || y >= H - NEAR) return false;
  let n = 0, left = -1;
  for (let x = 0; x < W; x++) {
    const [v, over, under] = [at(x, y), at(x, y - NEAR), at(x, y + NEAR)];
    // the same card on both sides: a card's own edge has the page on one
    if (Math.abs(v - over) > STEP && Math.abs(v - under) > STEP
      && Math.abs(over - under) <= STEP) {
      n += 1;
      if (left < 0) left = x;
    }
  }
  return n >= W * RULE && !boxed({ H, at }, left, y);
}

/** Every place the column may be cut: { up, down }, the last row a part
 * above it may show and the first row a part below it may. */
export function breaksOf(s) {
  const out = [];
  let from = -1;
  for (let y = 0; y <= s.H; y++) {
    if (y < s.H && even(s, y)) { if (from < 0) from = y; continue; }
    if (from >= 0 && (y - from >= GAP || y === s.H || from === 0)) {
      out.push({ up: Math.min(y, from + PAD), down: Math.max(from, y - PAD) });
    }
    from = -1;
    if (y < s.H && isRule(s, y) && !isRule(s, y - 1)) {
      out.push({ up: y - NEAR, down: y + NEAR });
    }
  }
  return out;
}

/** The sides of what stands between two rows, with a little page. */
function sides(s, top, foot) {
  let left = s.W, right = 0;
  for (let y = top; y < foot; y += 2) {
    const v = s.at(0, y);
    for (let x = 0; x < left; x++) {
      if (Math.abs(s.at(x, y) - v) > STEP) { left = x; break; }
    }
    for (let x = s.W - 1; x > right; x--) {
      if (Math.abs(s.at(x, y) - v) > STEP) { right = x; break; }
    }
  }
  return right > left ? [Math.max(0, left - PAD),
    Math.min(s.W, right + 1 + PAD)] : [0, s.W];
}

const nearest = (list, y) => list.reduce((a, b) =>
  (Math.abs(b - y) < Math.abs(a - y) ? b : a));

/** Whether one line of words is all that stands between two breaks: a part
 * that ends on it ends on a heading with nothing under it. */
const alone = (over, foot) => Boolean(over)
  && foot.up - over.down - 2 * PAD < LINE;

/** `box` moved to whole cards and rows of a phone screen, no taller than
 * `shape` (height by width) where one is given and any part is so low;
 * null when the picture has no two places to cut. */
export async function wholeBand(file, box, shape = Infinity) {
  const s = await scan(file);
  const breaks = breaksOf(s);
  if (breaks.length < 2) return null;
  const feet = (top) => breaks.filter((b, i) => b.up > top + PAD
    && !alone(breaks[i - 1], b)).map((b) => b.up);
  // only a top with something whole under it, or a crop asked for near
  // the foot of a screen would have none
  const tops = breaks.map((b) => b.down).filter((t) => feet(t).length);
  if (!tops.length) return null;
  const top = nearest(tops, box.top);
  const want = box.top + box.height;
  const under = feet(top)
    .sort((a, b) => Math.abs(a - want) - Math.abs(b - want));
  const cut = (foot) => {
    const [left, right] = sides(s, top, foot);
    return { left, top, width: right - left, height: foot - top };
  };
  const fits = (b) => b.height <= b.width * shape;
  return under.map(cut).find(fits)
    ?? (under.length ? cut(Math.min(...under)) : null);
}
