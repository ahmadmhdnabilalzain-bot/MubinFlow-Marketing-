// Two more files for the delivery zip, made as code from the identity's
// own filled shapes (no render, no picture): the mark as an EPS in
// colour, and the social profile images as SVG, a square avatar and a
// wide cover, the mark centred on the brand paper.
const fill = (id, hex) => (hex[id] ?? '#000000');
const pal = (identity) => Object.fromEntries(
  identity.palette.map((p) => [p.id, p.hex]));
const rgb = (h) => [1, 3, 5].map((i) =>
  (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(' ');

/** A path of M, L, C, Z (absolute) as PostScript, y flipped and moved
 * by (x, y) at scale k. */
function psPath(d, grid, k, x, y) {
  const out = ['newpath'];
  const at = (a, b) => `${(x + a * k).toFixed(2)} ${(y + (grid - b) * k)
    .toFixed(2)}`;
  for (const m of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (m[1] === 'M') out.push(`${at(n[0], n[1])} moveto`);
    if (m[1] === 'L') out.push(`${at(n[0], n[1])} lineto`);
    if (m[1] === 'C') out.push(`${at(n[0], n[1])} ${at(n[2], n[3])} `
      + `${at(n[4], n[5])} curveto`);
    if (m[1] === 'Z') out.push('closepath');
  }
  return out;
}

/** The mark in colour as an Encapsulated PostScript file. */
export function markEps(identity, side = 400) {
  const g = identity.mark.grid, k = side / g, hex = pal(identity);
  const lines = ['%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${side} ${side}`,
    `%%Title: ${identity.slug} mark`, '%%Creator: MubinFlow - Marketing',
    '%%EndComments'];
  for (const s of identity.mark.shapes) {
    lines.push(`${rgb(fill(s.fill, hex))} setrgbcolor`,
      ...psPath(s.d, g, k, 0, 0), 'fill');
  }
  lines.push('%%EOF');
  return Buffer.from(lines.join('\n') + '\n', 'latin1');
}

function svgDoc(w, h, bg, shapes, grid, size, hex) {
  const k = size / grid, x = (w - size) / 2, y = (h - size) / 2;
  const body = shapes.map((s) => `<path d="${s.d}" fill="${fill(s.fill, hex)}"`
    + '/>').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `
    + `viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>`
    + `<g transform="translate(${x} ${y}) scale(${k})">${body}</g></svg>\n`;
}

/** The avatar (1024 x 1024, mark at 60%, safe inside a round crop) and
 * the cover (1500 x 500, mark at 56% of the height). */
export function socialFiles(identity) {
  const hex = pal(identity), g = identity.mark.grid;
  const paper = hex.paper ?? '#ffffff', sh = identity.mark.shapes;
  return [{ path: 'social/avatar.svg', bytes: Buffer.from(
    svgDoc(1024, 1024, paper, sh, g, 614, hex)) },
  { path: 'social/cover.svg', bytes: Buffer.from(
    svgDoc(1500, 500, paper, sh, g, 280, hex)) }];
}

export const extraFiles = (identity) => [
  { path: 'logo/mark-colour.eps', bytes: markEps(identity) },
  ...socialFiles(identity)];
