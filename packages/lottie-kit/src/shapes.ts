// Shape items: the drawing parts of a layer. Each returns plain Lottie
// JSON; `still` and `move` (ease.ts) make a value fixed or animated.
import { still } from "./ease";
import type { Bezier, LayerTransform, Num, Path, Pos, ShapeItem,
  Transform, Vec } from "./types";

type Maybe<P> = P | undefined;

/** "#RRGGBB" to the 0..1 floats Lottie uses for colour. */
export function colour(hex: string): Vec {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`Colour "${hex}" is not in #RRGGBB form`);
  const n = parseInt(m[1]!, 16);
  const c = (s: number) => Math.round(((n >> s) & 255) / 255 * 1e4) / 1e4;
  return [c(16), c(8), c(0), 1];
}

const num = (v: Maybe<Num>, d: number): Num => v ?? still(d);
const pos = (v: Maybe<Pos>, d: Vec): Pos => v ?? still(d);

export function transform(t: Partial<LayerTransform> = {}): LayerTransform {
  return { p: pos(t.p, [0, 0]), a: pos(t.a, [0, 0]),
    s: pos(t.s, [100, 100]), r: num(t.r, 0), o: num(t.o, 100),
    sk: num(t.sk, 0), sa: num(t.sa, 0) };
}

export function group(name: string, items: ShapeItem[],
  t?: Partial<LayerTransform>): ShapeItem {
  const tr: Transform = { ty: "tr", ...transform(t) };
  return { ty: "gr", nm: name, it: [...items, tr] };
}

export function path(name: string, ks: Bezier | Path): ShapeItem {
  const k = "a" in ks ? ks : still(ks);
  return { ty: "sh", nm: name, ks: k };
}

export function rect(name: string, size: Vec, centre: Vec = [0, 0],
  round: Maybe<Num> = undefined): ShapeItem {
  return { ty: "rc", nm: name, s: still(size), p: still(centre),
    r: num(round, 0) };
}

export function ellipse(name: string, size: Vec | Pos,
  centre: Vec = [0, 0]): ShapeItem {
  const s = Array.isArray(size) ? still(size) : size;
  return { ty: "el", nm: name, s, p: still(centre) };
}

export function fill(name: string, hex: string, opacity?: Num,
  evenOdd = false): ShapeItem {
  return { ty: "fl", nm: name, c: still(colour(hex)), o: num(opacity, 100),
    r: evenOdd ? 2 : 1 };
}

export type StrokeOptions = { width: Num | number; opacity?: Num;
  cap?: "butt" | "round" | "square"; join?: "miter" | "round" | "bevel" };

const CAPS = { butt: 1, round: 2, square: 3 } as const;
const JOINS = { miter: 1, round: 2, bevel: 3 } as const;

export function stroke(name: string, hex: string,
  o: StrokeOptions): ShapeItem {
  const w = typeof o.width === "number" ? still(o.width) : o.width;
  return { ty: "st", nm: name, c: still(colour(hex)), o: num(o.opacity, 100),
    w, lc: CAPS[o.cap ?? "round"], lj: JOINS[o.join ?? "round"] };
}

/** Trim path: draws only from `start` to `end` percent of the stroke's
 *  length, turned by `offset` degrees. The loader and the tick both
 *  live on this. */
export function trim(name: string, p: { start?: Num; end?: Num;
  offset?: Num }): ShapeItem {
  return { ty: "tm", nm: name, s: num(p.start, 0), e: num(p.end, 100),
    o: num(p.offset, 0), m: 1 };
}
