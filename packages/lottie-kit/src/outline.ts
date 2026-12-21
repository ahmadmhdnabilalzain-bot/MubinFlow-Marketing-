// Text outlines to Lottie shapes. vector-kit turns a word into one SVG
// path string (`Outline.d`); this reads that string into bezier shapes,
// so Arabic and Latin lettering can be drawn, filled or trimmed in a
// Lottie file without any font in the player.
import { fill, group, path } from "./shapes";
import type { Bezier, ShapeItem, Vec } from "./types";

/** What this module needs from vector-kit's `Outline`. */
export type OutlineLike = { d: string };

const TOKEN = /([MmLlHhVvCcSsQqTtZzAa])|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/g;
const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4,
  Q: 4, T: 2, Z: 0 };
const r3 = (n: number) => Math.round(n * 1e3) / 1e3;

type Cmd = { op: string; a: number[] };

function commands(d: string): Cmd[] {
  const out: Cmd[] = [];
  let op = "";
  let nums: number[] = [];
  const flush = () => {
    if (!op) return;
    const n = ARGS[op.toUpperCase()]!;
    if (n === 0) { out.push({ op, a: [] }); return; }
    if (nums.length === 0 || nums.length % n) {
      throw new Error(`Path command ${op} has the wrong number of values`);
    }
    for (let k = 0; k < nums.length; k += n) {
      const o = k > 0 && op === "M" ? "L" : k > 0 && op === "m" ? "l" : op;
      out.push({ op: o, a: nums.slice(k, k + n) });
    }
  };
  for (const m of d.matchAll(TOKEN)) {
    if (m[1]) {
      if (/[Aa]/.test(m[1])) {
        throw new Error("Arc commands are not read; outline the shape first");
      }
      flush(); op = m[1]; nums = [];
    } else nums.push(Number(m[2]));
  }
  flush();
  return out;
}

type Vertex = { p: Vec; i: Vec; o: Vec };

class Pen {
  readonly done: Bezier[] = [];
  private vs: Vertex[] = [];
  private cur: Vec = [0, 0];
  private start: Vec = [0, 0];
  private last: Vec | null = null;
  /** Which curve `last` is the handle of: smooth commands mirror only
   * a handle of their own kind (S after C or S, T after Q or T). */
  private lastKind: "c" | "q" | null = null;

  private begin(p: Vec): void {
    this.end(false);
    this.vs = [{ p, i: [0, 0], o: [0, 0] }];
    this.start = p; this.cur = p;
  }
  private ensure(): void { if (!this.vs.length) this.begin(this.cur); }
  private add(p: Vec, c1?: Vec, c2?: Vec): void {
    this.ensure();
    const from = this.vs[this.vs.length - 1]!;
    if (c1) from.o = [c1[0]! - from.p[0]!, c1[1]! - from.p[1]!];
    const i: Vec = c2 ? [c2[0]! - p[0]!, c2[1]! - p[1]!] : [0, 0];
    this.vs.push({ p, i, o: [0, 0] });
    this.cur = p;
  }
  end(closed: boolean): void {
    if (this.vs.length > 1 || (closed && this.vs.length === 1)) {
      this.flush(closed);
    }
    this.vs = [];
  }
  private flush(closed: boolean): void {
    const vs = this.vs.slice();
    const f = vs[0]!, l = vs[vs.length - 1]!;
    if (closed && vs.length > 1 && l.p[0] === f.p[0] && l.p[1] === f.p[1]) {
      f.i = l.i; vs.pop();
    }
    this.done.push({ c: closed, v: vs.map((v) => v.p.map(r3)),
      i: vs.map((v) => v.i.map(r3)), o: vs.map((v) => v.o.map(r3)) });
    if (closed) this.cur = this.start;
  }
  apply({ op, a }: Cmd): void {
    const rel = op === op.toLowerCase();
    const [x, y] = this.cur as [number, number];
    const abs = (k: number): Vec =>
      rel ? [x + a[k]!, y + a[k + 1]!] : [a[k]!, a[k + 1]!];
    switch (op.toUpperCase()) {
      case "M": this.begin(abs(0)); this.keep(null); break;
      case "L": this.add(abs(0)); this.keep(null); break;
      case "H": this.add([rel ? x + a[0]! : a[0]!, y]); this.keep(null); break;
      case "V": this.add([x, rel ? y + a[0]! : a[0]!]); this.keep(null); break;
      case "C": this.add(abs(4), abs(0), abs(2)); this.keep("c", abs(2));
        break;
      case "S": this.add(abs(2), this.reflect("c"), abs(0));
        this.keep("c", abs(0)); break;
      case "Q": this.quad(abs(0), abs(2)); break;
      case "T": this.quad(this.reflect("q"), abs(0)); break;
      case "Z": this.end(true); this.keep(null); break;
    }
  }
  private keep(kind: "c" | "q" | null, handle: Vec | null = null): void {
    this.lastKind = kind; this.last = handle;
  }
  private reflect(kind: "c" | "q"): Vec {
    const [x, y] = this.cur as [number, number];
    return this.last && this.lastKind === kind
      ? [2 * x - this.last[0]!, 2 * y - this.last[1]!] : [x, y];
  }
  private quad(q: Vec, p: Vec): void {
    const [x, y] = this.cur as [number, number];
    const c1: Vec = [x + 2 / 3 * (q[0]! - x), y + 2 / 3 * (q[1]! - y)];
    const c2: Vec = [p[0]! + 2 / 3 * (q[0]! - p[0]!),
      p[1]! + 2 / 3 * (q[1]! - p[1]!)];
    this.add(p, c1, c2); this.keep("q", q);
  }
}

/** An SVG path string as bezier shapes, one per subpath. Lines, cubic and
 *  quadratic curves are kept as they are (a quadratic is raised to a
 *  cubic, which draws the same curve). Arcs are refused in words. */
export function pathToBeziers(d: string): Bezier[] {
  const pen = new Pen();
  for (const c of commands(d)) pen.apply(c);
  pen.end(false);
  return pen.done;
}

/** A filled group holding the outline, ready to put on a layer. */
export function outlineShape(name: string, o: OutlineLike, hex: string,
  evenOdd = false): ShapeItem {
  const parts = pathToBeziers(o.d).map((b, n) => path(`${name} ${n + 1}`, b));
  if (!parts.length) throw new Error("The outline has no shapes to draw");
  return group(name, [...parts, fill(`${name} fill`, hex, undefined,
    evenOdd)]);
}
