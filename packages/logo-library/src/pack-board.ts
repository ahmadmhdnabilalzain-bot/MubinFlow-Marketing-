// The boards of a pack: the board of applications, the overview of a
// logo series, and the contact sheet of the slides.
import { shift } from "./colour";
import { packLogoIn, packLogoList } from "./pack-logo";
import type { PackSpec } from "./pack-types";
import { box, label, mockRow, svgOf, t } from "./slide-kit";

/** The board: the brand over a row of applications, or (a series) the
 * whole set of logos as a grid. */
export function boardSvg(spec: PackSpec, w: number, h: number,
  grid = false): string {
  const p = spec.palette, m = w / 1920;
  const head = box(0, 0, w, h, 0, p.ground)
    + packLogoIn(spec, "lockup", 90 * m, 70 * m, 520 * m, 150 * m)
    + label(spec.sector, w - 90 * m, 120 * m, p.ink, "end")
    + t("inter", spec.tagline, w - 90 * m, 175 * m, 26 * m, shift(p.ink, 0.25),
      "end");
  if (grid) return svgOf(w, h, head + logoGrid(spec, w, h));
  return svgOf(w, h, head + box(70 * m, 280 * m, w - 140 * m, h - 350 * m,
    44 * m, p.secondary, 'opacity=".4"') + mockRow(spec, spec.mockups,
    120 * m, 320 * m, w - 240 * m, h - 430 * m));
}

function logoGrid(spec: PackSpec, w: number, h: number): string {
  const list = packLogoList(spec), p = spec.palette;
  const cols = list.length > 12 ? 6 : 4, m = w / 1920;
  const rows = Math.ceil(list.length / cols);
  const gx = 70 * m, top = 280 * m, gap = 18 * m;
  const cw = (w - gx * 2 - gap * (cols - 1)) / cols;
  const ch = (h - top - 60 * m - gap * (rows - 1)) / rows;
  return list.map(([mark, v], i) => {
    const x = gx + (i % cols) * (cw + gap), y = top + Math.floor(i / cols)
      * (ch + gap);
    const rev = v.startsWith("reverse");
    const g = rev ? p.ink : v === "mono" ? shift(p.ground, -0.05)
      : shift(p.ground, 0.04);
    return box(x, y, cw, ch, 16 * m, g, 'stroke="#00000012"')
      + packLogoIn(spec, v, x + cw * 0.08, y + ch * 0.12, cw * 0.84,
        ch * 0.76, mark);
  }).join("");
}

/** The slides as a contact sheet, three across. */
export function sheetSvg(spec: PackSpec, pngs: Uint8Array[]): string {
  const p = spec.palette, cw = 740, ch = 416;
  const cells = pngs.map((b, i) => {
    const x = 80 + (i % 3) * (cw + 30), y = 190 + Math.floor(i / 3)
      * (ch + 40);
    return `<image x="${x}" y="${y}" width="${cw}" height="${ch}" `
      + `href="data:image/png;base64,${Buffer.from(b).toString("base64")}"/>`
      + `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="none" `
      + 'stroke="#00000022"/>';
  }).join("");
  return svgOf(2400, 1350, box(0, 0, 2400, 1350, 0, p.ground)
    + packLogoIn(spec, "lockup", 80, 40, 440, 120) + cells
    + label("Overview sheet", 2320, 100, p.ink, "end"));
}
