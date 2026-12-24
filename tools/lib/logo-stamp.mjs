// The company stamp as outlined vector files (LEDGER 4hw): a round and
// a rectangular layout, each in blue and in black, set in English and
// Arabic from the licence. Every letter is an outline from the kit's
// own fonts, so a stamp maker needs no font. Made only from facts the
// licence gives and the client has confirmed; the wording a stamp may
// carry is the client's to clear (the sheet's `wordingCleared`).
import './logo-tsx.mjs';
import { BK } from './logo-svg.mjs';

const FONTS = await import(new URL(
  '../../packages/brand-kit/src/fonts.ts', import.meta.url).href);
export const INKS = { blue: '#1d3f8f', black: '#111111' };
export const SHAPES = ['round', 'rect'];
const LATIN = 'inter-bold', ARABIC = 'ibm-plex-sans-arabic-bold';

const f2 = (n) => Math.round(n * 100) / 100;

/** One line of text as an outline path, set to fit `w` wide (and no
 * taller than `maxH`), centred on (cx, cy). */
export function lineD(text, arabic, cx, cy, w, maxH) {
  const s = FONTS.shape(arabic ? ARABIC : LATIN, text);
  const b = BK.bbox(s.cmds);
  const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const k = Math.min(w / bw, maxH / bh);
  const tx = cx - ((b.x0 + b.x1) / 2) * k, ty = cy - ((b.y0 + b.y1) / 2) * k;
  return BK.toD(BK.place(s.cmds, k, tx, ty));
}

/** The thinnest line of a stamp, as a share of its width: 1.5% is 0.4 mm
 * on a 27 mm stamp, which a rubber or laser stamp keeps. */
export const MIN_LINE = 0.015;
/** The widths of the drawn lines, in the stamp's own units (round is 300
 * wide, rectangular 400). */
export const LINES = { round: { size: 300, outer: 9, inner: 5 },
  rect: { size: 400, frame: 12 } };
const ring = (cx, cy, r, w) => {
  const c = (rr) => `M${f2(cx - rr)} ${cy}A${rr} ${rr} 0 1 0 ${f2(cx + rr)} `
    + `${cy}A${rr} ${rr} 0 1 0 ${f2(cx - rr)} ${cy}Z`;
  return c(r) + c(r - w);
};
const frame = (x, y, w, h, t) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`
  + `M${x + t} ${y + t}H${x + w - t}V${y + h - t}H${x + t}Z`;

/** The licence wording of a stamp, from a data sheet. */
export function stampLines(sheet) {
  const lic = sheet.licence?.number;
  return { en: sheet.stampWording?.en ?? sheet.tradeName.en,
    ar: sheet.stampWording?.ar ?? sheet.tradeName.ar ?? sheet.tradeName.en,
    no: lic?.value ?? '' };
}

export function stampSvg(sheet, shape, colour) {
  const l = stampLines(sheet), ink = INKS[colour];
  const round = shape === 'round', S = round ? 300 : 400;
  const H = round ? 300 : 220;
  // one name line per chosen language (5bf); alone, it takes the middle
  const two = sheet.languages.length > 1;
  const name = (lang, y, w, h) => sheet.languages.includes(lang)
    ? [lineD(l[lang], lang === 'ar', S / 2, y, w, h)] : [];
  const parts = round ? [ring(150, 150, 144, LINES.round.outer),
    ring(150, 150, 114, LINES.round.inner),
    ...name('en', two ? 105 : 130, 170, two ? 34 : 44),
    ...name('ar', two ? 150 : 130, 150, 44),
    lineD(`No. ${l.no}`, false, 150, 200, 110, 22)]
    : [frame(6, 6, 388, 208, LINES.rect.frame),
      ...name('en', two ? 58 : 87, 330, two ? 36 : 48),
      ...name('ar', two ? 116 : 87, 300, two ? 44 : 56),
      lineD(`No. ${l.no}`, false, 200, 178, 200, 26)];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${H}" `
    + `width="${S}" height="${H}"><title>${l.en}</title><path `
    + `fill="${ink}" fill-rule="evenodd" d="${parts.join('')}"/></svg>\n`;
}

/** The four stamp files: round and rect, blue and black. */
export function stampFiles(sheet) {
  if (!sheet.wordingCleared) {
    throw new Error('the stamp wording is not cleared by the client');
  }
  if (sheet.licence?.number?.status !== 'confirmed') {
    throw new Error('the licence number is not confirmed');
  }
  return SHAPES.flatMap((s) => Object.keys(INKS).map((c) => ({
    path: `stamp/stamp-${s}-${c}.svg`,
    bytes: Buffer.from(stampSvg(sheet, s, c)) })));
}
