// The files of a logo delivery the brand kit does not draw (LEDGER 4ta):
// the tight mark, favicon, app icon, share image, the two wordmarks on
// one line box, the near-square stacked lockups in English and Arabic,
// and the versioned manifest. All are code over the identity's own
// shapes (the symbol's clean master included, 5be) and shaped text: no
// picture model draws a letter.
import './logo-tsx.mjs';
import { sha } from './logo-ban-kit.mjs';

const at = (p) => new URL(p, import.meta.url).href;
const G = await import(at('../../packages/brand-kit/src/geometry.ts'));
const BKK = await import(at('../../packages/brand-kit/src/index.ts'));

const VERSION = '1.0.0';
const SIDE = 200;
const half = (v) => Math.round(v * 2) / 2;
const up = (v) => Math.ceil(v * 2) / 2;

/** The lockup's items of one part, with their palette hex. */
function partOf(id, lockup, part) {
  const hex = Object.fromEntries(id.palette.map((p) => [p.id, p.hex]));
  return BKK.layout(id, lockup).items.filter((i) => i.part === part)
    .map((i) => ({ cmds: i.cmds, hex: hex[i.colour] }));
}

const boxOf = (items) => G.union(items.map((i) => G.bbox(i.cmds)));

/** The items scaled by k, their ink's top left corner put at (x, y). */
function fit(items, k, x, y) {
  const b = boxOf(items);
  return items.map((i) => ({ hex: i.hex, cmds: G.mapPoints(i.cmds,
    (px, py) => [half((px - b.x0) * k + x), half((py - b.y0) * k + y)]) }));
}

const size = (items) => { const b = boxOf(items);
  return { w: b.x1 - b.x0, h: b.y1 - b.y0 }; };

const svg = (w, h, items) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" `
  + `width="${w}" height="${h}">${items.map((i) =>
    `<path fill="${i.hex}" d="${G.toD(i.cmds)}"/>`).join('')}</svg>\n`);

const png = (items, vw, vh, w, h, ground) => BKK.encodePng(
  BKK.renderLayers(items, vw, vh, w, h, ground));

/** The mark alone, its view box the ink itself. */
function tightMark(mark) {
  const s = size(mark), items = fit(mark, SIDE / Math.max(s.w, s.h), 0, 0);
  const b = size(items);
  return svg(up(b.w), up(b.h), items);
}

/** The mark centred in a square, filling `share` of it. */
function squared(mark, share) {
  const s = size(mark), k = SIDE * share / Math.max(s.w, s.h);
  return svg(SIDE, SIDE, fit(mark, k, (SIDE - s.w * k) / 2,
    (SIDE - s.h * k) / 2));
}

/** Both names on one line box, the Arabic ink as tall as the English. */
function wordmarks(words) {
  const ink = SIDE / 2, box = ink * 1.2;
  return Object.fromEntries(Object.entries(words).map(([l, items]) => {
    const s = size(items), k = ink / s.h;
    return [l, svg(up(s.w * k), box, fit(items, k, 0, (box - ink) / 2))];
  }));
}

// A square canvas. Everything sits inside the circle a round avatar
// cuts, with clear space; the mark has one size whatever the name, and
// the name is held by both a width and a height.
const CANVAS = SIDE * 2, MARK = 0.42, GAP = 0.05;
const NAME = { w: 0.66, h: 0.16 };

function stacked(mark, word) {
  const m = size(mark), n = size(word);
  const mk = CANVAS * MARK / Math.max(m.w, m.h);
  const k = Math.min(CANVAS * NAME.w / n.w, CANVAS * NAME.h / n.h);
  const gap = CANVAS * GAP;
  const top = (CANVAS - (m.h * mk + gap + n.h * k)) / 2;
  return { w: CANVAS, h: CANVAS, items: [
    ...fit(mark, mk, (CANVAS - m.w * mk) / 2, top),
    ...fit(word, k, (CANVAS - n.w * k) / 2, top + m.h * mk + gap)] };
}

/** 1200 x 630: the reversed lockup on the client's own dark colour. */
function shareImage(id, paper, ground) {
  const items = BKK.layout(id, 'horizontal').items
    .map((i) => ({ cmds: i.cmds, hex: paper }));
  const s = size(items), k = Math.min(800 / s.w, 400 / s.h);
  return png(fit(items, k, (1200 - s.w * k) / 2, (630 - s.h * k) / 2),
    1200, 630, 1200, 630, ground);
}

function stackedFiles(id, mark, words) {
  return Object.entries(words).flatMap(([lang, word]) => {
    const s = stacked(mark, word);
    const px = { w: 1024, h: Math.round(1024 * s.h / s.w) };
    return [{ path: `logo/stacked-${lang}.svg`,
      bytes: svg(s.w, s.h, s.items) },
    { path: `logo/stacked-${lang}-1024.png`,
      bytes: png(s.items, s.w, s.h, px.w, px.h) }];
  });
}

/** The files to add, given the identity and the brand kit's own logo
 * files (`made`, paths under logo/). */
export function deliveryFiles(identity, made, langs) {
  const id = BKK.parseIdentity(identity);
  const mark = partOf(id, 'mark', 'mark');
  const parts = { en: ['horizontal', 'latin'], ar: ['arabic', 'arabic'] };
  const words = Object.fromEntries(langs.map((l) =>
    [l, partOf(id, ...parts[l])]));
  const hexOf = (c) => id.palette.find((p) => p.id === c).hex;
  const paper = hexOf(id.paper);
  const wm = wordmarks(words);
  const files = [
    { path: 'logo/mark-only.svg', bytes: tightMark(mark) },
    { path: 'logo/favicon.svg', bytes: squared(mark, 0.92) },
    { path: 'logo/app-icon.svg', bytes: squared(mark, 0.65) },
    ...langs.map((l) => ({ path: `logo/wordmark-${l}.svg`, bytes: wm[l] })),
    ...stackedFiles(id, mark, words),
    { path: 'logo/og-image.png', bytes: shareImage(id, paper,
      hexOf(id.ink)) }];
  return [...files, manifest(id.slug, [...made, ...files])];
}

/** The five files under version control (item 146), by their names. */
export const manifestNames = (slug) => ({
  'logo-dark.svg': `logo/svg/${slug}-horizontal-reversed.svg`,
  'logo-light.svg': `logo/svg/${slug}-horizontal-colour.svg`,
  'mark-only.svg': 'logo/mark-only.svg',
  'favicon.svg': 'logo/favicon.svg',
  'og-image.png': 'logo/og-image.png' });

function manifest(slug, all) {
  const by = new Map(all.map((f) => [f.path, f.bytes]));
  const files = Object.fromEntries(Object.entries(manifestNames(slug))
    .map(([name, p]) => [name, sha(by.get(p))]));
  return { path: 'logo/kit.json', bytes: Buffer.from(
    `${JSON.stringify({ version: VERSION, files }, null, 1)}\n`) };
}
