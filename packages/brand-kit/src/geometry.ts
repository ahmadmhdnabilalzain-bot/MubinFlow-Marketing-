// Path geometry on absolute commands: M L Q C Z. Arcs (A, a) are
// accepted on input and converted to cubic curves.
import { arcArgs, arcToCubics } from "./arcs";

export type Cmd =
  | { t: "M"; x: number; y: number }
  | { t: "L"; x: number; y: number }
  | { t: "Q"; x1: number; y1: number; x: number; y: number }
  | { t: "C"; x1: number; y1: number; x2: number; y2: number;
      x: number; y: number }
  | { t: "Z" };

export type Box = { x0: number; y0: number; x1: number; y1: number };
export type Point = [number, number];

const ARGS: Record<string, number> = {
  M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0,
};

const num = (n: number): string => String(Math.round(n * 100) / 100);

type St = { cx: number; cy: number; sx: number; sy: number;
  px: number; py: number; prev: string };

function step(up: string, a: number[], first: boolean, rel: boolean,
  st: St): Cmd {
  const ox = rel ? st.cx : 0, oy = rel ? st.cy : 0;
  const e = a.length;
  const refl = (k: string): [number, number] => st.prev === k ?
    [2 * st.cx - st.px, 2 * st.cy - st.py] : [st.cx, st.cy];
  if (up === "M" || up === "L") {
    const t = up === "M" && first ? "M" : "L";
    return { t, x: a[0]! + ox, y: a[1]! + oy };
  }
  if (up === "H") return { t: "L", x: a[0]! + ox, y: st.cy };
  if (up === "V") return { t: "L", x: st.cx, y: a[0]! + oy };
  if (up === "Q" || up === "T") {
    const k = refl("Q"), q = up === "Q";
    return { t: "Q", x1: q ? a[0]! + ox : k[0], y1: q ? a[1]! + oy : k[1],
      x: a[e - 2]! + ox, y: a[e - 1]! + oy };
  }
  if (up === "C" || up === "S") {
    const k = refl("C"), c = up === "C";
    return { t: "C", x1: c ? a[0]! + ox : k[0], y1: c ? a[1]! + oy : k[1],
      x2: a[e - 4]! + ox, y2: a[e - 3]! + oy, x: a[e - 2]! + ox,
      y: a[e - 1]! + oy };
  }
  return { t: "Z" };
}

function advance(c: Cmd, st: St): void {
  if (c.t === "Z") { st.cx = st.sx; st.cy = st.sy; } else {
    st.cx = c.x; st.cy = c.y;
    if (c.t === "M") { st.sx = c.x; st.sy = c.y; }
  }
  st.px = c.t === "C" ? c.x2 : c.t === "Q" ? c.x1 : st.cx;
  st.py = c.t === "C" ? c.y2 : c.t === "Q" ? c.y1 : st.cy;
  st.prev = c.t;
}

function arcs(out: Cmd[], st: St, list: ReturnType<typeof arcArgs>,
  rel: boolean): void {
  for (const a of list) {
    if (rel) { a[5] += st.cx; a[6] += st.cy; }
    for (const c of arcToCubics(st.cx, st.cy, a)) {
      out.push(c); advance(c, st);
    }
    st.cx = a[5]; st.cy = a[6]; st.prev = "A";
  }
}

export function parsePath(d: string): Cmd[] {
  const out: Cmd[] = [];
  const re = /([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)/g;
  const st: St = { cx: 0, cy: 0, sx: 0, sy: 0, px: 0, py: 0, prev: "" };
  for (const m of d.matchAll(re)) {
    const raw = m[1] ?? "", up = raw.toUpperCase(), rel = raw !== up;
    if (up === "A") { arcs(out, st, arcArgs(m[2] ?? ""), rel); continue; }
    const v = ((m[2] ?? "").match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [])
      .map(Number);
    const n = ARGS[up] ?? 0;
    if (up === "Z") { out.push({ t: "Z" }); advance({ t: "Z" }, st); }
    else {
      if (v.length === 0 || v.length % n !== 0) {
        throw new Error(`bad path arguments for ${raw}`);
      }
      for (let i = 0; i < v.length; i += n) {
        const c = step(up, v.slice(i, i + n), i === 0, rel, st);
        out.push(c); advance(c, st);
      }
    }
  }
  if (out.length === 0 || out[0]!.t !== "M") throw new Error("empty path");
  return out;
}

export function toD(cmds: Cmd[]): string {
  return cmds.map((c) => {
    if (c.t === "Z") return "Z";
    if (c.t === "M" || c.t === "L") return `${c.t}${num(c.x)} ${num(c.y)}`;
    if (c.t === "Q") {
      return `Q${num(c.x1)} ${num(c.y1)} ${num(c.x)} ${num(c.y)}`;
    }
    return `C${num(c.x1)} ${num(c.y1)} ${num(c.x2)} ${num(c.y2)} ` +
      `${num(c.x)} ${num(c.y)}`;
  }).join("");
}

export function mapPoints(cmds: Cmd[], f: (x: number, y: number) => Point):
  Cmd[] {
  return cmds.map((c): Cmd => {
    if (c.t === "Z") return c;
    const [x, y] = f(c.x, c.y);
    if (c.t === "M" || c.t === "L") return { t: c.t, x, y };
    const [x1, y1] = f(c.x1, c.y1);
    if (c.t === "Q") return { t: "Q", x1, y1, x, y };
    const [x2, y2] = f(c.x2, c.y2);
    return { t: "C", x1, y1, x2, y2, x, y };
  });
}

export const place = (cmds: Cmd[], k: number, tx: number, ty: number) =>
  mapPoints(cmds, (x, y) => [x * k + tx, y * k + ty]);

// Polylines (one per subpath, with a closed flag) from the curves.
export type Poly = { pts: Point[]; closed: boolean };

export function flatten(cmds: Cmd[], steps = 16): Poly[] {
  const out: Poly[] = [];
  let cur: Poly | undefined;
  let x = 0, y = 0;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  for (const c of cmds) {
    if (c.t === "M") {
      cur = { pts: [[c.x, c.y]], closed: false }; out.push(cur);
    } else if (c.t === "Z") {
      if (cur) { cur.closed = true; x = cur.pts[0]![0]; y = cur.pts[0]![1]; }
      continue;
    } else if (cur) {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        if (c.t === "L") { cur.pts.push([c.x, c.y]); break; }
        if (c.t === "Q") {
          const ax = lerp(lerp(x, c.x1, t), lerp(c.x1, c.x, t), t);
          const ay = lerp(lerp(y, c.y1, t), lerp(c.y1, c.y, t), t);
          cur.pts.push([ax, ay]);
        } else {
          const u = 1 - t;
          cur.pts.push([
            u * u * u * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 +
              t * t * t * c.x,
            u * u * u * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 +
              t * t * t * c.y]);
        }
      }
    }
    x = c.x; y = c.y;
  }
  return out;
}

export function bbox(cmds: Cmd[]): Box {
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity,
    y1: -Infinity };
  for (const p of flatten(cmds, 24)) {
    for (const [x, y] of p.pts) {
      b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x);
      b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
    }
  }
  return b;
}

export function union(boxes: Box[]): Box {
  return boxes.reduce((a, b) => ({ x0: Math.min(a.x0, b.x0),
    y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1),
    y1: Math.max(a.y1, b.y1) }));
}
