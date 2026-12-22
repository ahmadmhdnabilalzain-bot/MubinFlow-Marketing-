// The scene description a component returns for one frame. Plain
// data: the renderer page turns it into elements, tests read it.
import type { Lang } from './props';

export type StyleValue = string | number;

/** SVG elements, built in the SVG namespace by the page. */
export const SVG_TAGS = ['svg', 'g', 'path', 'rect', 'circle', 'line',
  'defs', 'linearGradient', 'radialGradient', 'stop', 'mask',
  'clipPath', 'text', 'image'] as const;
export type SvgTag = typeof SVG_TAGS[number];

export interface Grade {
  lift: number;
  gamma: number;
  gain: number;
  saturation: number;
}

export interface StudioNode {
  /** Unique within the clip: the page matches elements by it. */
  key: string;
  tag: 'div' | 'span' | 'img' | 'canvas' | SvgTag;
  style?: Record<string, StyleValue>;
  text?: string;
  lang?: Lang;
  dir?: 'ltr' | 'rtl';
  src?: string;
  /** SVG nodes: attributes, e.g. d, viewBox, fill, offset. */
  attrs?: Record<string, string | number>;
  /** Text that is read: kept inside the safe zone and measured. */
  ink?: boolean;
  grade?: Grade;
  /** Canvas nodes: called with the element after it is attached. A
   * 2d, WebGL or shader drawing plugs in here; it must be a pure
   * function of what the component closed over (frame, props). */
  draw?: (canvas: HTMLCanvasElement) => void;
  /** Canvas width and height in pixels (the drawing buffer). */
  size?: { w: number; h: number };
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
  kind: 'footage' | 'photograph' | 'image' | 'sequence' | 'sound';
  path: string;
  width: number;
  height: number;
  /** Footage: frames a second and the frame count, once extracted. */
  fps: number;
  count: number;
  /** Photograph or image: URL of the file, relative to the page. */
  url: string;
  /** Footage and sequences: folder of frames, 00001 onwards. */
  dir: string;
  /** Extension of those frames: jpg, or png when they carry alpha. */
  ext: string;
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
