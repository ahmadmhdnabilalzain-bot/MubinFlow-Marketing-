// What every slide is made from: a 1920 by 1080 svg, words set as
// outlines, a floor of soft shadows and a row of mock-ups.
import { n } from "./kit";
import { shift } from "./colour";
import { MOCKS_A } from "./mock-a";
import { MOCKS_B } from "./mock-b";
import type { LogoVariant, Mock, MockCtx } from "./mock-kit";
import { packLogoIn } from "./pack-logo";
import type { PackMockId, PackSpec } from "./pack-types";
import { marketingRun } from "./type";
import type { MarketingFont } from "./types";

export const W = 1920, H = 1080;
const MOCKS: Record<string, Mock> = Object.fromEntries(
  [...MOCKS_A, ...MOCKS_B].map((m) => [m.id, m]));

export function svgOf(w: number, h: number, inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `
    + `viewBox="0 0 ${w} ${h}"><defs><filter id="mf-blur" x="-30%" y="-30%" `
    + 'width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>'
    + `</defs>${inner}</svg>`;
}

export type Anchor = "start" | "middle" | "end";
/** Words as one outlined path. */
export function t(font: MarketingFont, text: string, x: number, y: number,
  cap: number, fill: string, anchor: Anchor = "start", track = 0): string {
  const w = marketingRun(font, text, 0, 0, cap, track).width;
  const x0 = anchor === "start" ? x : anchor === "middle" ? x - w / 2 : x - w;
  return `<path d="${marketingRun(font, text, x0, y, cap, track).d}" `
    + `fill="${fill}"/>`;
}
export const label = (s: string, x: number, y: number, fill: string,
  anchor: Anchor = "start"): string => t("inter", s.toUpperCase(), x, y, 15,
  fill, anchor, 0.18);

export const box = (x: number, y: number, w: number, h: number, r: number,
  fill: string, extra = ""): string => `<rect x="${n(x)}" y="${n(y)}" `
  + `width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"`
  + `${extra ? ` ${extra}` : ""}/>`;

export const ctxOf = (spec: PackSpec): MockCtx => ({ pal: spec.palette,
  logo: (v: LogoVariant, x, y, w, h) => packLogoIn(spec, v, x, y, w, h) });

/** The mock-ups in a row inside a box, each as tall as the row allows. */
export function mockRow(spec: PackSpec, ids: PackMockId[], x: number,
  y: number, w: number, h: number): string {
  const ms = ids.map((id) => MOCKS[id]!);
  const widest = ms.reduce((a, m) => a + m.w * (h / m.h), 0);
  const k = Math.min(1, (w + 70 * (ms.length - 1)) / widest);
  const gap = ms.length > 1 ? (w - widest * k) / (ms.length - 1) : 0;
  let cx = ms.length > 1 ? x : x + (w - widest * k) / 2;
  const c = ctxOf(spec);
  return ms.map((m) => {
    const s = (h / m.h) * k, out = `<g transform="translate(${n(cx)} ${n(y + (h
      - m.h * s) / 2)}) scale(${n(s)})">${m.draw(c)}</g>`;
    cx += m.w * s + gap;
    return out;
  }).join("");
}

export const tone = (spec: PackSpec, k: number): string =>
  shift(spec.palette.ground, k);
