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
  const c = flat ?? fill(s.fill);
  const f = c.startsWith("var(") ? `style="fill:${c}"` : `fill="${c}"`;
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

const mark = (id: Identity, flat?: string, onBand = false) =>
  id.mark.shapes.map((s) => shapeSvg(s, (c) => onBand && c === primaryId(id)
    ? "var(--c1)" : colourOf(id, c), flat)).join("");
/** The mark's primary parts are painted with the page's primary
 * variable, so the mark keeps its true colour in light and dark. */
const primaryId = (id: Identity): string =>
  (id.palette.find((c) => c.role === "primary") ?? id.palette[0]!).id;

/** Rectangle [x, y, w, h] in the art's units that the repeat must keep
 * clear of: the logo pill plus 18 px (16 asked, 2 spare), worked out
 * for a phone 340 px wide (the narrowest we design for), where the art
 * is smallest. */
export function quietRect(rtl: boolean, aspect: number,
  kind: "band" | "cover"): [number, number, number, number] {
  const u = kind === "band" ? 340 / 430 : 1, tall = kind === "band" ? 60 : 50;
  const lh = kind === "band" ? 38 : 32, side = kind === "band" ? 20 : 16;
  const pw = aspect * lh + (kind === "band" ? 36 : 28);
  const slack = kind === "band" ? 0 : 20;
  const qw = Math.min(430, (side + pw + 18) / u + slack);
  const top = kind === "band" ? 168 * 0.15 : 16;
  const qy = Math.max(0, top - 18 / u);
  const qh = top + (tall + 18) / u - qy;
  return [rtl ? 430 - qw : 0, qy, qw, qh];
}

/** The art, in a w x h box, built from the client's mark: the mark
 * repeated in a half-drop grid (tone on tone), one large mark bleeding
 * off the inline-end edge, and one ring orbiting it with a small copy
 * of the mark on the ring. One rhythm, two motifs; `rtl` puts the large
 * mark on the left so the page mirrors. */
export function artBody(id: Identity, w: number, h: number,
  rtl: boolean, quiet?: [number, number, number, number]): string {
  const g = id.mark.grid, m = 44, pitch = 64, M = h * 0.8;
  const cx = rtl ? M * 0.3 : w - M * 0.3, cy = h * 0.52;
  const at = (x: number, y: number, size: number, flat?: string) =>
    `<g transform="translate(${num(x - size / 2)} ${num(y - size / 2)}) ` +
    `scale(${num(size / g)})">${mark(id, flat, !flat)}</g>`;
  const sat = (rtl ? -1 : 1) * -0.6;       // angle of the small copy
  const r = M * 0.74, sx = cx + r * Math.cos(Math.PI + sat),
    sy = cy + r * Math.sin(Math.PI + sat);
  const hole = quiet ? ` M${num(quiet[0])} ${num(quiet[1])}h${num(quiet[2])}` +
    `v${num(quiet[3])}h-${num(quiet[2])}Z` : "";
  const ring = colourOf(id, id.palette.find((c) => c.role === "accent")?.id
    ?? primaryId(id));
  return `<defs><pattern id="mk" width="${pitch}" height="${pitch * 2}" ` +
    `patternUnits="userSpaceOnUse"><g opacity=".05">` +
    `${at(m / 2 + 4, m / 2 + 4, m, "#FFFFFF")}` +
    `${at(m / 2 + 4 + pitch / 2, m / 2 + 4 + pitch, m, "#FFFFFF")}` +
    `</g></pattern><linearGradient id="sh" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset=".2" stop-color="#000" stop-opacity="0"/><stop ` +
    `offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>` +
    `</defs><path id="repeat" fill-rule="evenodd" fill="url(#mk)" ` +
    `d="M0 0H${w}V${h}H0Z${hole}"/><circle cx="${num(cx)}" cy="${num(cy)}" ` +
    `r="${num(r)}" fill="none" stroke="${ring}" stroke-width="1.6" ` +
    `opacity=".75"/><circle cx="${num(cx)}" cy="${num(cy)}" ` +
    `r="${num(M * 0.92)}" fill="none" stroke="#FFFFFF" stroke-width="1" ` +
    `opacity=".25"/><g id="hero">${at(cx, cy, M)}</g>` +
    `${at(sx, sy, M * 0.2)}<rect width="${w}" height="${h}" ` +
    `fill="url(#sh)" pointer-events="none"/>`;
}

/** The cover's art (cover-led page). */
export function coverArt(id: Identity, rtl = false, aspect = 3): string {
  return `<svg class="art" viewBox="0 0 430 232" ` +
    `preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
    `focusable="false">${artBody(id, 430, 232, rtl, quietRect(rtl, aspect,
      "cover"))}</svg>`;
}

const STEP = { low: 26, high: 8 };
// Cut shapes in a 100 x 40 box: the body-coloured land under the edge.
const CUTS: Record<Cut, string> = {
  arc: "M0 40V20C35 -6 85 -6 100 18V40Z",
  angle: "M0 40V24L100 4V40Z",
  step: `M0 40V${STEP.low}H48V${STEP.high}H100V40Z`,
};
/** Where the flat of the band ends and its cut begins (of 168). */
export const BAND_FLAT = 120;
/** How far the step's riser rises, as a fraction of the cut's height. */
export const STEP_RISER = (STEP.low - STEP.high) / 40;

/** The cut between cover and body, painted in the page colour. */
export const cutSvg = (c: Cut, cls = "cut"): string =>
  `<svg class="${cls}" viewBox="0 0 100 40" preserveAspectRatio="none" ` +
  `aria-hidden="true" focusable="false"><path d="${CUTS[c]}"/></svg>`;

/** The portrait-led page's brand band: one svg, 430 x 168, whose lower
 * edge is the cut turned upside down; the art runs to that edge because
 * the band's own outline is the only clip. */
export function bandSvg(id: Identity, rtl: boolean, aspect = 3): string {
  const flat = BAND_FLAT, k = (168 - flat) / 40;
  const flip = rtl ? `translate(430 168) scale(-4.3 -${k})` :
    `translate(0 168) scale(4.3 -${k})`;
  return `<svg class="band-art" viewBox="0 0 430 168" ` +
    `aria-hidden="true" focusable="false"><defs><clipPath id="bc">` +
    `<rect width="430" height="${flat}"/><path transform="${flip}" ` +
    `d="${CUTS[cutOf(id)]}"/></clipPath></defs><g clip-path="url(#bc)">` +
    `<rect width="430" height="168" style="fill:var(--c2)"/>` +
    `${artBody(id, 430, 168, rtl, quietRect(rtl, aspect, "band"))}` +
    `</g></svg>`;
}

/** A work-strip tile with no picture: the mark, cropped and turned. */
export function tile(id: Identity, i: number, text: string): string {
  const k = [[1.9, -10, -20], [2.6, 14, 30], [1.5, 40, 40]][i % 3]!;
  return `<div class="wk w${i}"><svg viewBox="0 0 100 100" ` +
    `preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
    `focusable="false"><g transform="translate(${k[2]} ${k[2]! / 2}) ` +
    `rotate(${k[1]} 50 50) scale(${k[0]})" opacity=".9">${mark(id)}` +
    `</g></svg><span>${esc(text)}</span></div>`;
}
