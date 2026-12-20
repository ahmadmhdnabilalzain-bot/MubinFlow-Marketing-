// The stamp's artwork (org/logo-package.json, step "stamp"): a vector
// file in two inks (blue, black) and two shapes (round, rectangular),
// its lines taken from the trade licence (trade name in English and
// in Arabic, licence number, emirate). Text only: no picture is made
// and no model is called (4tr). The physical stamp is not made here.
export type Licence = { nameEn: string; nameAr: string;
  licenceNo: string; emirate: string };
export const INKS = { blue: "#1d3f8f", black: "#111111" } as const;
export const SHAPES = ["round", "rect"] as const;
export type Ink = keyof typeof INKS;
export type Shape = (typeof SHAPES)[number];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The licence's gaps: a stamp is never made from a guess. */
export function licenceGaps(l: Partial<Licence>): string[] {
  return (["nameEn", "nameAr", "licenceNo", "emirate"] as const)
    .filter((k) => !l[k]?.trim());
}

/** One stamp as an SVG file. */
export function stampSvg(l: Licence, shape: Shape, ink: Ink): string {
  const c = INKS[ink];
  const [w, h] = shape === "round" ? [300, 300] : [360, 200];
  const frame = shape === "round"
    ? `<circle cx="150" cy="150" r="140" fill="none" stroke="${c}" `
      + `stroke-width="6"/><circle cx="150" cy="150" r="104" fill="none" `
      + `stroke="${c}" stroke-width="2"/>`
    : `<rect x="8" y="8" width="344" height="184" rx="10" fill="none" `
      + `stroke="${c}" stroke-width="6"/>`;
  const [x, y] = [w / 2, h / 2];
  const t = (dy: number, size: number, s: string) =>
    `<text x="${x}" y="${y + dy}" font-size="${size}" fill="${c}" `
    + `text-anchor="middle">${esc(s)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" `
    + `height="${h}" viewBox="0 0 ${w} ${h}">${frame}`
    + t(-24, 22, l.nameEn) + t(6, 22, l.nameAr)
    + t(36, 14, `Licence ${l.licenceNo}`) + t(58, 14, l.emirate)
    + "</svg>\n";
}

/** Every stamp file: each shape in each ink, as `stamp/<shape>-<ink>`. */
export function stampFiles(l: Licence): { path: string; text: string }[] {
  const bad = licenceGaps(l);
  if (bad.length > 0) {
    throw new Error(`the stamp needs the trade licence: ${bad.join(", ")}`);
  }
  return SHAPES.flatMap((s) => (Object.keys(INKS) as Ink[]).map((i) => ({
    path: `stamp/${s}-${i}.svg`, text: stampSvg(l, s, i) })));
}
