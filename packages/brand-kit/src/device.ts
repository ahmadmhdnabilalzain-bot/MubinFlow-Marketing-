// The brand device: the mark itself, repeated, cropped or set round a
// ring, drawn tone on tone so it carries a ground without taking over.
// Colours are mixes of a shape's palette colour and the ground, which
// lie on the line between two palette colours, so a picture that uses
// them still passes the palette check.
import { type Cmd, bbox, mapPoints, place, toD, union } from "./geometry";
import { hexToRgb, rgbToHex } from "./colour";
import { layout } from "./lockups";
import { hexOf, xmlText } from "./svg";
import type { Identity } from "./types";

export type DeviceKind = "tile" | "crop" | "orbit";
export const DEVICES: DeviceKind[] = ["tile", "crop", "orbit"];
export type DShape = { cmds: Cmd[]; hex: string };

export const mixHex = (a: string, b: string, t: number): string => {
  const x = hexToRgb(a), y = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => x[i]! + (y[i]! - x[i]!) * t) as
    [number, number, number]);
};

type Piece = { cmds: Cmd[]; colour: string };

// The mark, centred on the origin and one unit tall.
function unitMark(id: Identity): Piece[] {
  const items = layout(id, "mark").items;
  const b = union(items.map((i) => bbox(i.cmds)));
  const k = 1 / (b.y1 - b.y0), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  return items.map((i) => ({ colour: hexOf(id, i.colour),
    cmds: place(i.cmds, k, -cx * k, -cy * k) }));
}

const near = (a: string, b: string): boolean => {
  const x = hexToRgb(a), y = hexToRgb(b);
  return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) +
    Math.abs(x[2] - y[2]) < 60;
};

function stamp(p: Piece[], size: number, x: number, y: number, turn: number,
  ground: string, strength: number, alt: string): DShape[] {
  const c = Math.cos(turn), s = Math.sin(turn);
  // A shape the colour of the ground would vanish: it takes the paper.
  return p.map((q) => ({ hex: mixHex(ground,
    near(q.colour, ground) ? alt : q.colour, strength),
    cmds: mapPoints(q.cmds, (px, py): [number, number] =>
      [x + size * (px * c - py * s), y + size * (px * s + py * c)]) }));
}

/** Shapes that fill a w x h area, tone on tone against `ground`. */
export function deviceShapes(id: Identity, kind: DeviceKind, w: number,
  h: number, ground: string, strength = 0.13, crop = 2.3): DShape[] {
  const m = unitMark(id), out: DShape[] = [], alt = hexOf(id, id.paper);
  if (kind === "crop") {
    return stamp(m, h * crop, w * 0.88, h * 0.56, 0, ground, strength, alt);
  }
  if (kind === "tile") {
    const size = Math.min(w, h) / 6, step = size * 2.1;
    for (let r = -1, y = 0; y < h + step; r++, y += step * 0.62) {
      const dx = (r & 1) * step / 2;
      for (let x = -step + dx; x < w + step; x += step) {
        out.push(...stamp(m, size, x, y, 0, ground, strength, alt));
      }
    }
    return out;
  }
  const cx = w * 0.82, cy = h * 0.5;
  for (const [n, ring, size, off] of [[9, 0.62, 0.3, 0], [15, 1.05, 0.2, 0.2],
    [22, 1.5, 0.14, 0.1]] as const) {
    for (let i = 0; i < n; i++) {
      const a = (i + off) / n * Math.PI * 2;
      out.push(...stamp(m, h * size, cx + Math.cos(a) * h * ring,
        cy + Math.sin(a) * h * ring, a + Math.PI / 2, ground, strength, alt));
    }
  }
  return out;
}

const n2 = (v: number) => String(Math.round(v * 100) / 100);

/** The device as an SVG for the guide and the picture files. */
export function deviceSvg(id: Identity, kind: DeviceKind, w: number,
  h: number, ground: string, strength = 0.13): string {
  const paths = deviceShapes(id, kind, w, h, ground, strength).map((s) =>
    `<path fill="${s.hex}" d="${toD(s.cmds)}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ` +
    `${n2(h)}" preserveAspectRatio="xMidYMid slice" role="img">` +
    `<title>${xmlText(id.name)} brand device, ${kind}</title>` +
    `<rect width="${n2(w)}" height="${n2(h)}" fill="${ground}"/>` +
    `${paths}</svg>`;
}
