// Artwork for the card page, all drawn from the client's own mark and
// palette: a cover pattern built from the logo's shapes, a cut between
// cover and body whose form follows the mark (circle: arc, polygon:
// angle, rectangle: step), and tiles for the work strip when the sheet
// has no pictures.
import type { Identity } from "@payroll/marketing-brand-kit";
import { colourOf } from "./design";
import { esc } from "./signature";

export type Cut = "arc" | "angle" | "step";
type Shape = Identity["mark"]["shapes"][number];

/** The cut the mark suggests, from its first shape. */
export function cutOf(id: Identity): Cut {
  const s = id.mark.shapes[0] as Shape;
  return "circle" in s ? "arc" : "polygon" in s ? "angle" : "step";
}

const num = (n: number) => String(Math.round(n * 100) / 100);

function shapeSvg(s: Shape, fill: (id: string) => string,
  flat?: string): string {
  const f = `fill="${flat ?? fill(s.fill)}"`;
  if ("rect" in s) {
    const [x, y, w, h] = s.rect;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${f}/>`;
  }
  if ("circle" in s) {
    const [x, y, r] = s.circle;
    return `<circle cx="${x}" cy="${y}" r="${r}" ${f}/>`;
  }
  if ("polygon" in s) {
    return `<polygon points="${s.polygon.map((p) => p.map(num).join(","))
      .join(" ")}" ${f}/>`;
  }
  return `<path d="${esc(s.d)}" ${f}/>`;
}

const mark = (id: Identity, flat?: string) => id.mark.shapes.map((s) =>
  shapeSvg(s, (c) => colourOf(id, c), flat)).join("");

/** The cover's art: the mark tiled in white, and one large mark. */
export function coverArt(id: Identity): string {
  const g = id.mark.grid, tile = g * 1.9;
  return `<svg class="art" viewBox="0 0 430 220" ` +
    `preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
    `focusable="false"><defs><pattern id="mk" width="${tile}" ` +
    `height="${tile}" patternUnits="userSpaceOnUse" patternTransform=` +
    `"rotate(-14) scale(.52)"><g opacity=".1">${mark(id, "#FFFFFF")}</g>` +
    `</pattern></defs><rect width="430" height="220" fill="url(#mk)"/>` +
    `<g transform="translate(250 -40) scale(2.5)" opacity=".92">` +
    `${mark(id)}</g></svg>`;
}

const CUTS: Record<Cut, string> = {
  arc: "M0 40V22C40 -2 90 -2 100 22V40Z",
  angle: "M0 40V26L100 6V40Z",
  step: "M0 40V20H34V9H100V40Z",
};

/** The cut between cover and body, painted in the page colour. */
export const cutSvg = (c: Cut, cls = "cut"): string =>
  `<svg class="${cls}" viewBox="0 0 100 40" preserveAspectRatio="none" ` +
  `aria-hidden="true" focusable="false"><path d="${CUTS[c]}"/></svg>`;

/** A work-strip tile with no picture: the mark, cropped and turned. */
export function tile(id: Identity, i: number, text: string): string {
  const k = [[1.9, -10, -20], [2.6, 14, 30], [1.5, 40, 40]][i % 3]!;
  return `<div class="wk w${i}"><svg viewBox="0 0 100 100" ` +
    `preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
    `focusable="false"><g transform="translate(${k[2]} ${k[2]! / 2}) ` +
    `rotate(${k[1]} 50 50) scale(${k[0]})" opacity=".9">${mark(id)}` +
    `</g></svg><span>${esc(text)}</span></div>`;
}
