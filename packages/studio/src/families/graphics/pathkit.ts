// Path geometry for the graphics family: a small parser for absolute
// SVG path data (M L H V C Q Z), lengths, a mirror, and shapes drawn
// as paths. Pure: the same numbers on every machine.
export type Pt = readonly [number, number];
export interface Cmd {
  c: 'M' | 'L' | 'C' | 'Q' | 'Z';
  v: number[];
}

const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6,
  Q: 4, Z: 0 };

/** Parses absolute commands; throws a sentence a writer can act on. */
export function parsePath(d: string): Cmd[] {
  const toks = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const out: Cmd[] = [];
  let at: Pt = [0, 0];
  let i = 0;
  while (i < toks.length) {
    const t = (toks[i++] as string).toUpperCase();
    const n = ARGS[t];
    if (n === undefined || !/^[A-Z]$/.test(toks[i - 1] as string)
      || toks[i - 1] !== t) {
      throw new Error(`path: "${toks[i - 1]}" is not an absolute command `
        + '(use M L H V C Q Z in capitals)');
    }
    const v = toks.slice(i, i + n).map(Number);
    if (v.length < n || v.some((x) => !Number.isFinite(x))) {
      throw new Error(`path: "${t}" needs ${n} numbers`);
    }
    i += n;
    const cmd = norm(t, v, at);
    out.push(cmd);
    at = endOf(cmd, at);
  }
  if (out[0]?.c !== 'M') throw new Error('path: it must start with M');
  return out;
}

function norm(t: string, v: number[], at: Pt): Cmd {
  if (t === 'H') return { c: 'L', v: [v[0] as number, at[1]] };
  if (t === 'V') return { c: 'L', v: [at[0], v[0] as number] };
  return { c: t as Cmd['c'], v };
}

function endOf(m: Cmd, at: Pt): Pt {
  if (m.c === 'Z') return at;
  return [m.v[m.v.length - 2] as number, m.v[m.v.length - 1] as number];
}

const SEG = 24;

function bez(a: Pt, v: number[], u: number): Pt {
  const w = 1 - u;
  if (v.length === 4) {
    return [w * w * a[0] + 2 * w * u * (v[0] as number)
      + u * u * (v[2] as number), w * w * a[1] + 2 * w * u * (v[1] as number)
      + u * u * (v[3] as number)];
  }
  const k = [w * w * w, 3 * w * w * u, 3 * w * u * u, u * u * u];
  const x = [a[0], v[0], v[2], v[4]] as number[];
  const y = [a[1], v[1], v[3], v[5]] as number[];
  return [k.reduce((s, q, j) => s + q * (x[j] as number), 0),
    k.reduce((s, q, j) => s + q * (y[j] as number), 0)];
}

/** Polyline through every command, curves sampled. */
export function flatten(cmds: readonly Cmd[]): Pt[] {
  const pts: Pt[] = [];
  let at: Pt = [0, 0];
  let start: Pt = [0, 0];
  for (const m of cmds) {
    if (m.c === 'M') { start = [m.v[0] as number, m.v[1] as number]; }
    if (m.c === 'M' || m.c === 'L') {
      at = [m.v[0] as number, m.v[1] as number];
      pts.push(at);
    } else if (m.c === 'Z') {
      pts.push(start);
      at = start;
    } else {
      const from = at;
      for (let s = 1; s <= SEG; s++) pts.push(bez(from, m.v, s / SEG));
      at = endOf(m, at);
    }
  }
  return pts;
}

export function lengthOf(cmds: readonly Cmd[]): number {
  const pts = flatten(cmds);
  let sum = 0;
  for (let i = 1; i < pts.length; i++) {
    sum += Math.hypot((pts[i] as Pt)[0] - (pts[i - 1] as Pt)[0],
      (pts[i] as Pt)[1] - (pts[i - 1] as Pt)[1]);
  }
  return sum;
}

/** Point at a distance along the path (clamped to its ends). */
export function pointAt(cmds: readonly Cmd[], dist: number): Pt {
  const pts = flatten(cmds);
  let left = Math.max(0, dist);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as Pt;
    const b = pts[i] as Pt;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= len && len > 0) {
      return [a[0] + ((b[0] - a[0]) * left) / len,
        a[1] + ((b[1] - a[1]) * left) / len];
    }
    left -= len;
  }
  return pts[pts.length - 1] as Pt;
}

/** Path data text from commands, rounded to 2 decimals. */
export function toD(cmds: readonly Cmd[]): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  return cmds.map((m) => `${m.c}${m.v.map(r).join(' ')}`).join(' ');
}

/** Every point mapped through f (x then y pairs). */
export function mapCmds(
  cmds: readonly Cmd[], f: (p: Pt) => Pt,
): Cmd[] {
  return cmds.map((m) => {
    const v: number[] = [];
    for (let i = 0; i < m.v.length; i += 2) {
      const q = f([m.v[i] as number, m.v[i + 1] as number]);
      v.push(q[0], q[1]);
    }
    return { c: m.c, v };
  });
}

export interface Box { x: number; y: number; w: number; h: number }

const K = 0.5522847498;

export function ellipse(b: Box): Cmd[] {
  const cx = b.x + b.w / 2;
  const rx = b.w / 2;
  const ry = b.h / 2;
  const cy = b.y + b.h / 2;
  const kx = rx * K;
  const ky = ry * K;
  return [{ c: 'M', v: [cx, b.y] },
    { c: 'C', v: [cx + kx, b.y, b.x + b.w, cy - ky, b.x + b.w, cy] },
    { c: 'C', v: [b.x + b.w, cy + ky, cx + kx, b.y + b.h, cx, b.y + b.h] },
    { c: 'C', v: [cx - kx, b.y + b.h, b.x, cy + ky, b.x, cy] },
    { c: 'C', v: [b.x, cy - ky, cx - kx, b.y, cx, b.y] }];
}

export function roundBox(b: Box, r: number): Cmd[] {
  const q = Math.min(r, b.w / 2, b.h / 2);
  const [x0, y0, x1, y1] = [b.x, b.y, b.x + b.w, b.y + b.h];
  return [{ c: 'M', v: [x0 + q, y0] }, { c: 'L', v: [x1 - q, y0] },
    { c: 'Q', v: [x1, y0, x1, y0 + q] }, { c: 'L', v: [x1, y1 - q] },
    { c: 'Q', v: [x1, y1, x1 - q, y1] }, { c: 'L', v: [x0 + q, y1] },
    { c: 'Q', v: [x0, y1, x0, y1 - q] }, { c: 'L', v: [x0, y0 + q] },
    { c: 'Q', v: [x0, y0, x0 + q, y0] }];
}

export const line = (a: Pt, b: Pt): Cmd[] =>
  [{ c: 'M', v: [a[0], a[1]] }, { c: 'L', v: [b[0], b[1]] }];

/** Fraction of a path drawn at a time, for the two modes. */
export function drawnRange(
  mode: 'draw' | 'travel', t: number, segment: number,
): [number, number] {
  if (mode === 'draw') return [0, Math.min(1, Math.max(0, t))];
  const head = Math.max(0, t) * (1 + segment);
  return [Math.min(1, Math.max(0, head - segment)), Math.min(1, head)];
}
