// Shared pieces of the application mock-ups: a unique id for each
// gradient, the soft floor shadow and a logo set into a box.
import { n } from "./kit";
import type { PackPalette } from "./pack-types";

let counter = 0;
export const uid = (p: string): string => `${p}${++counter}`;

export type MockCtx = {
  pal: PackPalette;
  /** The brand's logo (`variant`) fitted and centred in the box. */
  logo: (variant: LogoVariant, x: number, y: number, w: number, h: number)
    => string;
};
export type LogoVariant = "lockup" | "stack" | "mark" | "name" | "reverse"
  | "reverse-stack" | "reverse-mark" | "mono";
export type Mock = { id: string; w: number; h: number;
  draw: (c: MockCtx) => string };

/** A soft ellipse on the floor under an object. */
export const shadow = (cx: number, cy: number, rx: number, ry: number,
  op = 0.28): string => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" `
  + `ry="${n(ry)}" fill="#000" opacity="${op}" filter="url(#mf-blur)"/>`;

export function lin(id: string, stops: [number, string][], x2 = 1, y2 = 0):
  string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">`
    + stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")
    + "</linearGradient>";
}

export const rrect = (x: number, y: number, w: number, h: number, r: number,
  fill: string, extra = ""): string => `<rect x="${n(x)}" y="${n(y)}" `
  + `width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"`
  + `${extra ? ` ${extra}` : ""}/>`;
