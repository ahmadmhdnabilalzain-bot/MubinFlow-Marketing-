// The scene description a component returns for one frame. Plain
// data: the renderer page turns it into elements, tests read it.
import type { Lang } from './props';

export type StyleValue = string | number;

export interface Grade {
  lift: number;
  gamma: number;
  gain: number;
  saturation: number;
}

export interface StudioNode {
  /** Unique within the clip: the page matches elements by it. */
  key: string;
  tag: 'div' | 'span' | 'img';
  style?: Record<string, StyleValue>;
  text?: string;
  lang?: Lang;
  dir?: 'ltr' | 'rtl';
  src?: string;
  /** Text that is read: kept inside the safe zone and measured. */
  ink?: boolean;
  grade?: Grade;
  children?: StudioNode[];
}

export interface Safe {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface Canvas {
  width: number;
  height: number;
  fps: number;
  frames: number;
}

export interface FontRef {
  id: string;
  lang: Lang;
  weight: number;
  file: string;
  scale: number;
}

export interface SourceInfo {
  id: string;
  kind: 'footage' | 'photograph' | 'image' | 'sound';
  path: string;
  width: number;
  height: number;
  /** Footage: frames a second and the frame count, once extracted. */
  fps: number;
  count: number;
  /** Photograph or image: URL of the file, relative to the page. */
  url: string;
  /** Footage: folder of extracted frames, named 00001.jpg onwards. */
  dir: string;
}

/** What a component may read. Frame is local to the clip. */
export interface Ctx {
  clipId: string;
  frame: number;
  length: number;
  fps: number;
  canvas: Canvas;
  safe: Safe;
  fonts: readonly FontRef[];
  sources: Readonly<Record<string, SourceInfo>>;
  /** Facts the renderer measured before the render (see prepare). */
  derived: Readonly<Record<string, number>>;
  measure: (text: string, family: string, weight: number, px: number)
    => number;
}

export const ink = (n: StudioNode): StudioNode => ({ ...n, ink: true });

export function walk(
  nodes: readonly StudioNode[], fn: (n: StudioNode) => void,
): void {
  for (const n of nodes) {
    fn(n);
    if (n.children) walk(n.children, fn);
  }
}
