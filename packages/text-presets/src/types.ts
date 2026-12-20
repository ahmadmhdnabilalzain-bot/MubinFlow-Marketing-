// Shared shapes. Offsets are in em (a multiple of the font size) so a
// preset reads the same at any size; `size` turns them into pixels.
export interface Props {
  opacity?: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  /** Reveal from the reading-start edge: 0 hidden, 1 whole. */
  wipe?: number;
  /** Blur, in em. */
  blur?: number;
}

export type Ease = "linear" | "out" | "expo" | "back" | "spring" | "smooth"
  | "inOut";

export type Order = "first" | "last" | "centre" | "edges" | "random";
export type Kind = "in" | "out";

export interface Frame { from: Props; to: Props }

/** Where a unit sits: its place, how many there are, the reading
 * direction (+1 left to right, -1 right to left). */
export interface Slot { i: number; n: number; sign: 1 | -1 }

export interface Preset {
  id: string;
  family: string;
  kind: Kind;
  label: string;
  ease: Ease;
  /** Seconds one unit takes. */
  dur: number;
  /** Seconds between neighbours. */
  each: number;
  order: Order;
  frame: (s: Slot) => Frame;
}

export interface Unit { text: string; word: number; glyph: number }

export interface Timing { start: number; dur: number }

export interface PlanOptions {
  /** Seconds before the first unit moves. */
  start?: number;
  /** Seconds one unit takes; overrides the preset. */
  dur?: number;
  /** Seconds between neighbours; overrides the preset. */
  each?: number;
  order?: Order;
  /** Stretch or squeeze the whole plan to this many seconds. */
  total?: number;
  /** Retime by a factor: 2 is twice as fast. */
  speed?: number;
  rtl?: boolean;
  /** The end state at once, no motion. */
  reducedMotion?: boolean;
}

export interface Plan {
  preset: Preset;
  text: string;
  units: Unit[];
  /** Words for joined scripts, never single letters. */
  mode: "glyphs" | "words";
  cursive: boolean;
  rtl: boolean;
  sign: 1 | -1;
  timings: Timing[];
  frames: Frame[];
  start: number;
  end: number;
  reducedMotion: boolean;
  options: PlanOptions;
}
