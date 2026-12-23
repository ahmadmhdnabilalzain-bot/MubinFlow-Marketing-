// The live scenario of the logo gates (LEDGER 4ta, 4kg): a delivery
// for the fixture client Rimal Roastery, built by code from the real
// tools (vector-kit outlines in Noto Sans and Noto Sans Arabic, the
// library's kit, the canvas renderer), then judged by every gate. Run
// with `node --import tsx tools/logo-bans-run.mjs`.
import './ts-load.mjs';
import { createRequire } from 'node:module';
import { sha } from './logo-ban-kit.mjs';
import { GUIDE, COLOUR_ROWS, svg } from './logo-ban-fixture.mjs';

const req = createRequire(new URL(
  '../../packages/logo-library/package.json', import.meta.url));
export const INK = '#0b3c5d';

/** A bold R of straight and round anchors on the half unit grid: stem,
 * bowl, leg and a counter; the bespoke cut is the 10 unit notch where
 * the leg leaves the bowl (the optical cut recorded on the route). */
const R_PATH = 'M0 0H60A28 28 0 0 1 60 56L100 100H62L40 60H30V100H0Z'
  + 'M30 22H58A4 4 0 0 1 58 38H30Z';
export const rMark = (c) => svg('0 0 100 100', `<path fill="${c}" `
  + `fill-rule="evenodd" d="${R_PATH}"/>`);

/** An outlined run as an svg of one line box of height 120. */
export async function wordmark(fontId, text, inkH, colour) {
  const { outlineText } = await import('../../packages/vector-kit/src/text');
  const { pathOf } = await import('../../packages/vector-kit/src/paper');
  const o = await outlineText(fontId, text, 1000);
  const b = pathOf(o.d).bounds;
  const k = inkH / b.height;
  const w = Math.ceil(b.width * k);
  const t = `translate(${-b.x * k} ${(120 - inkH) / 2 - b.y * k}) `
    + `scale(${k})`;
  return svg(`0 0 ${w} 120`, `<g transform="${t}"><path fill="${colour}" `
    + `d="${o.d}"/></g>`);
}

const inner = (s) => /<svg[^>]*>([\s\S]*)<\/svg>/.exec(s)[1];
const wh = (s) => /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s).slice(1)
  .map(Number);

/** The mark (100 units) beside a wordmark: a horizontal lockup. */
export function horizontal(mark, word) {
  const [w] = wh(word);
  return svg(`0 0 ${130 + w} 120`, `<g transform="translate(0 10)">${
    inner(mark)}</g><g transform="translate(130 0)">${inner(word)}</g>`);
}

/** The mark (60 wide) above a wordmark scaled to 100 wide: stacked,
 * near square so a social avatar does not crop it. */
export function stacked(mark, word) {
  const [w, h] = wh(word);
  const k = 100 / w;
  return svg(`0 0 100 ${Math.ceil(72 + h * k)}`, `<g transform="translate(`
    + `20 0) scale(0.6)">${inner(mark)}</g><g transform="translate(0 72) `
    + `scale(${k})">${inner(word)}</g>`);
}

/** The app icon: the mark alone, 65 % of a 100 unit canvas, centred. */
export const appIcon = (mark) => svg('0 0 100 100', `<g transform="`
  + `translate(17.5 17.5) scale(0.65)">${inner(mark)}</g>`);

/** The og image: the lockup on the void, 1200 x 630, from the canvas. */
export async function ogImage(lockupSvg) {
  const { createCanvas, loadImage } = req('@napi-rs/canvas');
  const c = createCanvas(1200, 630), g = c.getContext('2d');
  g.fillStyle = '#08080a'; g.fillRect(0, 0, 1200, 630);
  const [w, h] = wh(lockupSvg);
  const img = await loadImage(Buffer.from(lockupSvg.replace('<svg ',
    `<svg width="800" height="${Math.round(800 * h / w)}" `)));
  g.drawImage(img, 200, 315 - Math.round(400 * h / w), 800,
    Math.round(800 * h / w));
  return c.toBuffer('image/png');
}

/** The whole delivery for Rimal Roastery, ready for `logoBansGate`. */
export async function rimalDelivery() {
  const light = rMark(INK), dark = rMark('#ffffff');
  const en = await wordmark('noto-sans-bold', 'Rimal', 100, INK);
  const ar = await wordmark('noto-sans-arabic-bold',
    '\u0631\u0645\u0627\u0644', 112, INK);
  const enD = en.replaceAll(INK, '#ffffff');
  const files = {
    'logo-light.svg': light, 'logo-dark.svg': dark, 'mark-only.svg': light,
    'favicon.svg': light, 'app-icon.svg': appIcon(light),
    'logo-horizontal-en.svg': horizontal(light, en),
    'logo-horizontal-ar.svg': horizontal(light, ar),
    'logo-stacked-en.svg': stacked(light, en),
    'logo-stacked-ar.svg': stacked(light, ar),
    'wordmark-en.svg': en, 'wordmark-ar.svg': ar,
  };
  files['og-image.png'] = await ogImage(horizontal(dark, enD));
  const names = ['logo-dark.svg', 'logo-light.svg', 'mark-only.svg',
    'favicon.svg', 'og-image.png'];
  return { master: light, wordmark: en, light, dark, files,
    palette: COLOUR_ROWS.slice(0, 1).map((p) => ({ ...p, hex: INK })),
    manifest: { version: '1.0.0', files: Object.fromEntries(names.map(
      (n) => [n, sha(files[n])])) }, guide: GUIDE,
    mark: { id: 'rimal-r', tags: [] }, route: { sector: 'general' },
    client: 'rimal-roastery', spec: { origin: 'drawn', weight: 700,
      cut: { kind: 'optical-cut', note: 'notch where the leg leaves the '
        + 'bowl, 10 units' } }, library: [], delivered: [] };
}
