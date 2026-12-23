// The slice of the Lottie JSON format this writer produces. Names follow
// the format itself (ks, ip, op, tm, fl), so a file reads like any other.
export type Vec = number[];

export type Bezier = { c: boolean; v: Vec[]; i: Vec[]; o: Vec[] };

/** A bezier easing handle pair: out of this key, into the next. */
export type Handle = { x: number[]; y: number[] };

/** What a key stores: a number in a list, a vector as it is, a path
 *  in a list. */
export type Held<V> = V extends number ? number[] : V extends Vec ? V : V[];

export type Key<V> = {
  t: number; s: Held<V>; h?: 1; o?: Handle; i?: Handle;
};

export type Prop<V> = { a: 0; k: V } | { a: 1; k: Key<V>[] };

export type Num = Prop<number>;
export type Pos = Prop<Vec>;
export type Path = Prop<Bezier>;

export type Transform = {
  ty: "tr"; p: Pos; a: Pos; s: Pos; r: Num; o: Num;
  sk: Num; sa: Num; nm?: string;
};

export type LayerTransform = Omit<Transform, "ty" | "nm">;

export type ShapeItem =
  | { ty: "gr"; nm: string; it: ShapeItem[] }
  | { ty: "sh"; nm: string; ks: Path }
  | { ty: "rc"; nm: string; s: Pos; p: Pos; r: Num }
  | { ty: "el"; nm: string; s: Pos; p: Pos }
  | { ty: "fl"; nm: string; c: Pos; o: Num; r: 1 | 2 }
  | { ty: "st"; nm: string; c: Pos; o: Num; w: Num; lc: 1 | 2 | 3;
      lj: 1 | 2 | 3; ml?: number }
  | { ty: "tm"; nm: string; s: Num; e: Num; o: Num; m: 1 | 2 }
  | Transform;

export type Layer = {
  ty: 4; nm: string; ind: number; ip: number; op: number; st: number;
  ddd: 0; sr: 1; ao: 0; bm: 0; ks: LayerTransform; shapes: ShapeItem[];
};

export type Lottie = {
  v: string; nm: string; fr: number; ip: number; op: number;
  w: number; h: number; ddd: 0; assets: never[]; layers: Layer[];
};
