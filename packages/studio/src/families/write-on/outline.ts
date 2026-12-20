// Write-on, the outline: a whole run of text shaped to glyph outlines
// by the packages/vector-kit shaper, handed to the page as path data.
// This file is pure and browser safe: it only reads path text. The
// shaping itself (harfbuzz, whole run, so Arabic keeps its joins) is
// done before the render, in Node, and its result is a few props.

export interface Outline {
  /** One path: every glyph of the run, baseline at y 0, y down. */
  d: string;
  /** Advance of the run, and the room above and below the baseline,
   * in the same units as d. */
  width: number;
  ascent: number;
  descent: number;
}

/** One closed shape of the outline (a glyph body, a dot, a counter). */
export interface Contour {
  /** Absolute path data of this shape alone. */
  d: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4,
  Q: 4, T: 2, A: 7, Z: 0 };

const isCmd = (t: string): boolean => /^[A-Za-z]$/.test(t);
const num = (v: number): string => `${Math.round(v * 100) / 100}`;

interface Walk {
  cx: number;
  cy: number;
  sx: number;
  sy: number;
  /** Last control point, for the S and T shorthands. */
  kx: number;
  ky: number;
  out: Contour[];
  parts: string[];
  pts: number[];
}

function close(w: Walk): void {
  if (w.pts.length === 0) {
    w.parts = [];
    return;
  }
  const xs = w.pts.filter((_, i) => i % 2 === 0);
  const ys = w.pts.filter((_, i) => i % 2 === 1);
  w.out.push({ d: w.parts.join(' '), x0: Math.min(...xs), y0: Math.min(...ys),
    x1: Math.max(...xs), y1: Math.max(...ys) });
  w.parts = [];
  w.pts = [];
}

function put(w: Walk, c: string, v: number[]): void {
  w.parts.push(c + v.map(num).join(' '));
  w.pts.push(...v);
}

function step(w: Walk, t: string, rel: boolean, v: number[]): void {
  const ox = rel ? w.cx : 0;
  const oy = rel ? w.cy : 0;
  const ab = (a: number[]): number[] => a.map((n, i) =>
    n + (i % 2 === 0 ? ox : oy));
  if (t === 'M') {
    close(w);
    const [x, y] = ab(v) as [number, number];
    put(w, 'M', [x, y]);
    [w.cx, w.cy, w.sx, w.sy, w.kx, w.ky] = [x, y, x, y, x, y];
  } else if (t === 'L' || t === 'H' || t === 'V') {
    const [x, y] = t === 'L' ? ab(v) as [number, number]
      : t === 'H' ? [(v[0] as number) + ox, w.cy] : [w.cx, (v[0] as number)
        + oy];
    put(w, 'L', [x, y]);
    [w.cx, w.cy, w.kx, w.ky] = [x, y, x, y];
  } else if (t === 'C' || t === 'S') {
    const a = ab(v);
    const f = t === 'S' ? [2 * w.cx - w.kx, 2 * w.cy - w.ky] : [];
    const q = [...f, ...a] as [number, number, number, number, number, number];
    put(w, 'C', q);
    [w.kx, w.ky, w.cx, w.cy] = [q[2], q[3], q[4], q[5]];
  } else if (t === 'Q' || t === 'T') {
    const a = ab(v);
    const f = t === 'T' ? [2 * w.cx - w.kx, 2 * w.cy - w.ky] : [];
    const q = [...f, ...a] as [number, number, number, number];
    put(w, 'Q', q);
    [w.kx, w.ky, w.cx, w.cy] = [q[0], q[1], q[2], q[3]];
  } else if (t === 'Z') {
    w.parts.push('Z');
    [w.cx, w.cy, w.kx, w.ky] = [w.sx, w.sy, w.sx, w.sy];
    close(w);
  } else {
    throw new Error('outline: an arc (A) is not read; glyph outlines are '
      + 'made of lines and curves');
  }
}

/** The closed shapes of path data, each as absolute data of its own.
 * Reads M L H V C S Q T Z, capital or small. Throws a sentence a
 * writer can act on for anything else. */
export function contoursOf(d: string): Contour[] {
  const toks = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const w: Walk = { cx: 0, cy: 0, sx: 0, sy: 0, kx: 0, ky: 0, out: [],
    parts: [], pts: [] };
  let i = 0;
  while (i < toks.length) {
    const tok = toks[i++] as string;
    const t = tok.toUpperCase();
    const n = ARGS[t];
    if (!isCmd(tok) || n === undefined) {
      throw new Error(`outline: "${tok}" is not a path command it reads`);
    }
    const rel = tok !== t;
    let cmd = t;
    do {
      const v = toks.slice(i, i + n).map(Number);
      if (v.length < n || v.some((x) => !Number.isFinite(x))) {
        throw new Error(`outline: "${tok}" needs ${n} numbers`);
      }
      i += n;
      step(w, cmd, rel, v);
      if (cmd === 'M') cmd = 'L';
    } while (n > 0 && i < toks.length && !isCmd(toks[i] as string));
  }
  close(w);
  return w.out;
}

/** The outline's path data as one absolute path, whole run. */
export function wholePath(d: string): string {
  return contoursOf(d).map((c) => c.d).join(' ');
}

export const boundsOf = (cs: readonly Contour[]): { x0: number; y0: number;
  x1: number; y1: number } => ({
  x0: Math.min(...cs.map((c) => c.x0)), y0: Math.min(...cs.map((c) => c.y0)),
  x1: Math.max(...cs.map((c) => c.x1)), y1: Math.max(...cs.map((c) => c.y1)),
});

/** Most shapes one line may have: a joined line is a few dozen. */
export const MAX_CONTOURS = 400;

/** Why an outline cannot be written on, as a sentence, or null. */
export function outlineFault(o: Outline): string | null {
  if (!(o.width > 0) || !(o.ascent + o.descent > 0)) {
    return 'the outline has no size: width, ascent and descent must be '
      + 'above zero';
  }
  let cs: Contour[];
  try {
    cs = contoursOf(o.d);
  } catch (e) {
    return (e as Error).message;
  }
  if (cs.length === 0) return 'the outline has no shapes in it';
  if (cs.length > MAX_CONTOURS) {
    return `the outline has ${cs.length} shapes; a line may have `
      + `${MAX_CONTOURS} at most`;
  }
  const b = boundsOf(cs);
  const slack = 0.02 * o.width;
  if (b.x0 < -slack || b.x1 > o.width + slack || b.y0 < -o.ascent - slack
    || b.y1 > o.descent + slack) {
    return 'the outline reaches outside its width, ascent and descent; '
      + 'it was shaped at a different size than they say';
  }
  return null;
}

/** An outline from a shaped run (vector-kit `outlineText`): the whole
 * path, the advance, and the room above and below the baseline taken
 * from the ink itself, a little loose, so the box hugs the word. */
export function outlineOf(run: { d: string; width: number }): Outline {
  const d = wholePath(run.d);
  const b = boundsOf(contoursOf(d));
  const pad = Math.max(1, Math.round(run.width * 0.01));
  return { d, width: Math.max(run.width, b.x1 + pad),
    ascent: Math.max(1, Math.ceil(-b.y0) + pad),
    descent: Math.max(0, Math.ceil(b.y1) + pad) };
}
