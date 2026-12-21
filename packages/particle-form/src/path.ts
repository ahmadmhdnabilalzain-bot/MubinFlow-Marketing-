// An SVG path string to straight pieces. Every command of the path
// grammar is read, absolute or relative. Arcs need their two flags
// written as separate numbers (the form every editor writes).
import { arcPoints } from "./arc";
import type { Box, Contour, Pt } from "./types";

const ARGC: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6,
  s: 4, q: 4, t: 2, a: 7, z: 0 };
const NUM = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;
const CMD = /([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g;

export interface Tok { cmd: string; args: number[] }

export function tokenise(d: string): Tok[] {
  const out: Tok[] = [];
  const bad = d.replace(CMD, "").trim();
  if (bad) throw new Error(`path command ${bad[0]} is unknown`);
  for (const m of d.matchAll(CMD)) {
    const cmd = m[1]!, k = ARGC[cmd.toLowerCase()]!;
    const stray = m[2]!.replace(NUM, "").replace(/[\s,]/g, "");
    if (stray) throw new Error(`path command ${stray[0]} is unknown`);
    const nums = (m[2]!.match(NUM) ?? []).map(Number);
    if (k === 0) { out.push({ cmd, args: [] }); continue; }
    if (nums.length === 0 || nums.length % k !== 0) {
      throw new Error(`path command ${cmd} has ${nums.length} numbers`);
    }
    for (let i = 0; i < nums.length; i += k) {
      const next = cmd === "M" ? "L" : cmd === "m" ? "l" : cmd;
      out.push({ cmd: i === 0 ? cmd : next, args: nums.slice(i, i + k) });
    }
  }
  return out;
}

const steps = (len: number, tol: number) =>
  Math.min(64, Math.max(4, Math.ceil(Math.sqrt(len / tol))));
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

class Walker {
  contours: Contour[] = [];
  cur: Pt = { x: 0, y: 0 };
  start: Pt = { x: 0, y: 0 };
  ctrl: Pt | null = null;
  run: Contour | null = null;
  constructor(readonly tol: number) {}

  move(p: Pt) {
    this.run = { pts: [p], closed: false };
    this.contours.push(this.run);
    this.cur = this.start = p;
  }
  line(p: Pt) {
    if (!this.run) this.move(this.cur);
    this.run!.pts.push(p);
    this.cur = p;
  }
  close() {
    if (this.run) this.run.closed = true;
    this.cur = this.start;
    this.run = null;
  }
  cubic(a: Pt, b: Pt, e: Pt) {
    const s = this.cur;
    const n = steps(dist(s, a) + dist(a, b) + dist(b, e), this.tol);
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      this.line({
        x: u * u * u * s.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x
          + t * t * t * e.x,
        y: u * u * u * s.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y
          + t * t * t * e.y });
    }
    this.ctrl = b;
  }
  quad(a: Pt, e: Pt) {
    const s = this.cur;
    const n = steps(dist(s, a) + dist(a, e), this.tol);
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      this.line({ x: u * u * s.x + 2 * u * t * a.x + t * t * e.x,
        y: u * u * s.y + 2 * u * t * a.y + t * t * e.y });
    }
    this.ctrl = a;
  }
}

const reflect = (c: Pt | null, o: Pt): Pt =>
  c ? { x: 2 * o.x - c.x, y: 2 * o.y - c.y } : o;

function apply(w: Walker, t: Tok): void {
  const a = t.args, rel = t.cmd === t.cmd.toLowerCase();
  const o = rel ? w.cur : { x: 0, y: 0 };
  const P = (i: number): Pt => ({ x: o.x + a[i]!, y: o.y + a[i + 1]! });
  const prev = w.ctrl;
  w.ctrl = null;
  switch (t.cmd.toLowerCase()) {
    case "m": return w.move(P(0));
    case "l": return w.line(P(0));
    case "h": return w.line({ x: o.x + a[0]!, y: w.cur.y });
    case "v": return w.line({ x: w.cur.x, y: (rel ? w.cur.y : 0) + a[0]! });
    case "c": return w.cubic(P(0), P(2), P(4));
    case "s": return w.cubic(reflect(prev, w.cur), P(0), P(2));
    case "q": return w.quad(P(0), P(2));
    case "t": return w.quad(reflect(prev, w.cur), P(0));
    case "a": return arc(w, a, P(5));
    default: return w.close();
  }
}

function arc(w: Walker, a: number[], e: Pt): void {
  for (const p of arcPoints(w.cur, a[0]!, a[1]!, a[2]!, a[3] !== 0,
    a[4] !== 0, e, w.tol)) w.line(p);
}

/** Flatten a path to contours. `tol` is the flatness in path units. */
export function flattenPath(d: string, tol = 0.25): Contour[] {
  const w = new Walker(tol);
  for (const t of tokenise(d)) apply(w, t);
  const out = w.contours.filter((c) => c.pts.length > 1);
  if (out.length === 0) throw new Error("path has no drawing in it");
  return out;
}

export function boundsOf(contours: Contour[]): Box {
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity,
    y1: -Infinity };
  for (const c of contours) for (const p of c.pts) {
    b.x0 = Math.min(b.x0, p.x); b.x1 = Math.max(b.x1, p.x);
    b.y0 = Math.min(b.y0, p.y); b.y1 = Math.max(b.y1, p.y);
  }
  return b;
}
