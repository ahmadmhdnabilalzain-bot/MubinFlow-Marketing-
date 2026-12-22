// The display list: every mark of a frame as data, already placed on
// screen. The component draws it and the gates measure it, so what is
// judged is what is drawn.
import {
  IDENT, apply, bounds, path, scaleOf, type Mat, type Pt,
} from './geom';
import { textWidth } from './widths';
import type { Face } from './types';

export type Role = 'ground' | 'decor' | 'character' | 'type' | 'carrier'
  | 'app' | 'fx';

export interface Box { x0: number; y0: number; x1: number; y1: number }

export interface Item {
  id: string;
  role: Role;
  tag: 'path' | 'text' | 'image';
  m: Mat;
  opacity: number;
  fill?: string;
  stroke?: string;
  sw?: number;
  dash?: string;
  d?: string;
  text?: string;
  face?: Face;
  size?: number;
  anchor?: 'middle' | 'start';
  src?: string;
  /** Local outline, for the screen box. */
  local: Pt[];
}

export interface Paint { fill?: string; stroke?: string; sw?: number;
  opacity?: number; dash?: string }

export const shape = (id: string, role: Role, pts: Pt[], paint: Paint,
  m: Mat = IDENT, closed = true): Item => ({ id, role, tag: 'path', m,
  opacity: paint.opacity ?? 1, fill: paint.fill ?? 'none',
  ...(paint.stroke ? { stroke: paint.stroke, sw: paint.sw ?? 4 } : {}),
  ...(paint.dash ? { dash: paint.dash } : {}),
  d: path(pts, closed), local: pts });

export interface Words { face: Face; size: number; fill: string;
  anchor?: 'middle' | 'start'; opacity?: number }

/** One line of text whose baseline sits at (0, 0) of `m`. */
export function words(id: string, role: Role, text: string, o: Words,
  m: Mat): Item {
  const w = textWidth(text, o.face, o.size);
  const x0 = o.anchor === 'start' ? 0 : -w / 2;
  return { id, role, tag: 'text', m, opacity: o.opacity ?? 1, text,
    face: o.face, size: o.size, fill: o.fill, anchor: o.anchor ?? 'middle',
    local: [[x0, -o.size * 0.74], [x0 + w, -o.size * 0.74],
      [x0 + w, o.size * 0.22], [x0, o.size * 0.22]] };
}

export function picture(id: string, src: string, w: number, h: number,
  m: Mat, opacity: number): Item {
  return { id, role: 'type', tag: 'image', m, opacity, src,
    local: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2],
      [-w / 2, h / 2]] };
}

export const boxOf = (it: Item): Box =>
  bounds(it.local.map((p) => apply(it.m, p)));

/** Text height on screen, after every transform. */
export const screenSize = (it: Item): number =>
  (it.size ?? 0) * scaleOf(it.m);

/** A rounded rectangle centred on (0, 0) as points. */
export function roundRect(w: number, h: number, r: number): Pt[] {
  const k = Math.min(r, w / 2, h / 2);
  const corner = (cx: number, cy: number, from: number): Pt[] =>
    Array.from({ length: 7 }, (_v, i) => {
      const a = from + (i / 6) * (Math.PI / 2);
      return [cx + Math.cos(a) * k, cy + Math.sin(a) * k] as Pt;
    });
  const x = w / 2 - k;
  const y = h / 2 - k;
  return [...corner(x, y, 0), ...corner(-x, y, Math.PI / 2),
    ...corner(-x, -y, Math.PI), ...corner(x, -y, Math.PI * 1.5)];
}

export const circle = (r: number, n = 40): Pt[] => Array.from(
  { length: n }, (_v, i) => [Math.cos((i / n) * 2 * Math.PI) * r,
    Math.sin((i / n) * 2 * Math.PI) * r] as Pt);
