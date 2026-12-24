// Optical spacing (lettering guide: space by area, not by distance):
// each Latin pair is given about the same blank area between its facing
// sides, round sides counted only to a fixed depth.
const STEPS = 12;

/** Straight segments of a glyph, curves cut into short lines. */
function lines(cmds) {
  const out = [];
  let at = null, start = null;
  const to = (p) => { out.push([at, p]); at = p; };
  for (const c of cmds) {
    if (c[0] === 'M') { at = start = [c[1], c[2]]; continue; }
    if (c[0] === 'Z') { to(start); continue; }
    if (c[0] === 'L') { to([c[1], c[2]]); continue; }
    const p = [at];
    for (let i = 1; i < c.length; i += 2) p.push([c[i], c[i + 1]]);
    for (let k = 1; k <= 8; k++) to(bezier(p, k / 8));
  }
  return out;
}

function bezier(p, t) {
  let q = p;
  while (q.length > 1) {
    q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t,
      q[i][1] + (b[1] - q[i][1]) * t]);
  }
  return q[0];
}

/** Where a row at `y` leaves the ink: [leftmost, rightmost] or null. */
function span(segs, y) {
  const xs = segs.filter(([a, b]) => (a[1] - y) * (b[1] - y) < 0)
    .map(([a, b]) => a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
  return xs.length ? [Math.min(...xs), Math.max(...xs)] : null;
}

function blank(left, right, xHeight) {
  const limit = xHeight * 0.35;
  const l = lines(left), r = lines(right);
  let sum = 0;
  for (let k = 0; k < STEPS; k++) {
    const y = -xHeight * (k + 0.5) / STEPS;
    const a = span(l, y), b = span(r, y);
    sum += a && b ? Math.min(b[0] - a[1], limit) : limit;
  }
  return sum / STEPS;
}

const moved = (cmds, dx) => cmds.map((c) => c.map((v, i) =>
  (i % 2 ? v + dx : v)));

/** The glyphs, each moved so that every pair inside a word holds about
 * the same blank area; word spaces are left as set. */
export function spaced(glyphs, words, { upm, xHeight }) {
  const pairs = glyphs.slice(1).map((g, i) => (words[i] === words[i + 1]
    ? blank(glyphs[i].cmds, g.cmds, xHeight) : null));
  const known = pairs.filter((p) => p !== null).sort((a, b) => a - b);
  const target = known[Math.floor(known.length / 2)] ?? 0;
  const most = upm * 0.04;
  let dx = 0;
  return glyphs.map((g, i) => {
    const area = pairs[i - 1];
    if (area !== null && area !== undefined) {
      dx += Math.max(-most, Math.min(most, target - area));
    }
    return { ...g, cmds: moved(g.cmds, dx) };
  });
}
