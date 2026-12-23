// Flat shapes for the mock-up scenes: rounded boxes, polygons, a
// rotation, and a lockup fitted into a rectangle. Colours that are
// mixes of two palette colours stay on the palette line.
import { type Box, type Cmd, bbox, mapPoints, place, union }
  from "./geometry";
import { layout } from "./lockups";
import type { Layer } from "./raster";
import { variantHex } from "./svg";
import type { Identity, LockupName, Variant } from "./types";

export const rrect = (x: number, y: number, w: number, h: number,
  r: number): Cmd[] => [
  { t: "M", x: x + r, y }, { t: "L", x: x + w - r, y },
  { t: "Q", x1: x + w, y1: y, x: x + w, y: y + r },
  { t: "L", x: x + w, y: y + h - r },
  { t: "Q", x1: x + w, y1: y + h, x: x + w - r, y: y + h },
  { t: "L", x: x + r, y: y + h },
  { t: "Q", x1: x, y1: y + h, x, y: y + h - r },
  { t: "L", x, y: y + r }, { t: "Q", x1: x, y1: y, x: x + r, y },
  { t: "Z" }];

export const poly = (pts: [number, number][]): Cmd[] => [
  ...pts.map(([x, y], i): Cmd => ({ t: i ? "L" : "M", x, y })),
  { t: "Z" }];

/** Turn `cmds` by `deg` clockwise about (cx, cy); never mirrors. */
export function turn(cmds: Cmd[], deg: number, cx: number, cy: number):
  Cmd[] {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return mapPoints(cmds, (x, y) => [cx + (x - cx) * c - (y - cy) * s,
    cy + (x - cx) * s + (y - cy) * c]);
}

export type Placed = { name: LockupName; variant: Variant; fill: string;
  deg: number; layers: Layer[]; parts: { mark?: Layer[]; arabic?: Layer[];
  latin?: Layer[] }; box: Box };

/** The lockup centred in `r`, filling `share` of it, turned by `deg`. */
export function fitLockup(id: Identity, name: LockupName, v: Variant,
  r: Box, share: number, fill: string, deg = 0): Placed {
  const lk = layout(id, name);
  const b = union(lk.items.map((i) => bbox(i.cmds)));
  const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const k = Math.min(share * (r.x1 - r.x0) / bw,
    share * (r.y1 - r.y0) / bh);
  const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  const tx = cx - ((b.x0 + b.x1) / 2) * k;
  const ty = cy - ((b.y0 + b.y1) / 2) * k;
  const parts: Placed["parts"] = {};
  const layers = lk.items.map((i) => {
    const l = { cmds: turn(place(i.cmds, k, tx, ty), deg, cx, cy),
      hex: variantHex(id, i.colour, v) };
    (parts[i.part] ??= []).push(l);
    return l;
  });
  return { name, variant: v, fill, deg, layers, parts,
    box: union(layers.map((l) => bbox(l.cmds))) };
}
