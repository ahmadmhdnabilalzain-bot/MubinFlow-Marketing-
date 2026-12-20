// A clean logo delivery for the logo gate tests (LEDGER 4ta): one
// bold L mark with a gold square on the half unit grid, two colours,
// no strokes. Tests copy it and plant one fault each.
import { createRequire } from 'node:module';
import { sha } from './logo-ban-kit.mjs';

const req = createRequire(new URL(
  '../../packages/logo-library/package.json', import.meta.url));
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const RING = 'M0 0H40V60H100V100H0Z';
const ring = (c) => `<path fill="${c}" d="${RING}"/>`;
const dot = (c) => `<path fill="${c}" d="M60 0H100V40H60Z"/>`;

export const INK = '#0b3c5d';
export const GOLD = '#9a6b00';
export const svg = (vb, body) => `<svg ${NS} viewBox="${vb}">${body}</svg>`;
export const MARK = svg('0 0 100 100', ring(INK) + dot(GOLD));
export const MARK_DARK = svg('0 0 100 100',
  ring('#ffffff') + dot('#f0b429'));
const block = (x, w) => `<path fill="${INK}" d="M${x} 0H${x + w}V40H${x}Z"/>`;
export const WORD_EN = svg('0 0 200 40', block(0, 90) + block(110, 90));
export const WORD_AR = svg('0 0 200 40', block(0, 100) + block(120, 80));
const lockup = (vb, x, y, w) => svg(vb, `<g transform="translate(${x} ${y}) `
  + `scale(0.5)">${ring(INK)}${dot(GOLD)}</g>`
  + `<path fill="${INK}" d="M${w} 30H${w + 120}V70H${w}Z"/>`);
export const COLOUR_ROWS = [
  { hex: INK, rgb: [11, 60, 93], cmyk: [88, 36, 0, 64],
    pantone: 'Pantone 7694 C' },
  { hex: GOLD, rgb: [154, 107, 0], cmyk: [0, 31, 100, 40],
    pantone: 'Pantone 7556 C' }];

const DOS = ['Keep clear space', 'Use the supplied files', 'Use the dark '
  + 'version on dark', 'Keep the colours', 'Scale together'];
const list = (a) => a.map((x) => `- ${x}`).join('\n');
const AR_DO = (x) => `\u0627\u0633\u062a\u062e\u062f\u0645 `
  + `\u0627\u0644\u0645\u0644\u0641\u0627\u062a `
  + `\u0627\u0644\u0645\u0639\u062a\u0645\u062f\u0629 ${x}`;
const AR_NO = (x) => `\u0644\u0627 \u062a\u0645\u062f\u062f `
  + `\u0627\u0644\u0634\u0639\u0627\u0631 \u0623\u0648 `
  + `\u062a\u063a\u064a\u0631 \u0623\u0644\u0648\u0627\u0646\u0647 ${x}`;
export const GUIDE = {
  en: `# Do\n${list(DOS)}\n# Don't\n${list(DOS.map((x) => `Never ${x}`))}`,
  ar: `# \u0627\u0641\u0639\u0644\n${list(DOS.map(AR_DO))}\n`
    + `# \u0644\u0627 \u062a\u0641\u0639\u0644\n${list(DOS.map(AR_NO))}`,
};

/** The kit's files, with a PNG og image drawn by the canvas library. */
export function kitFiles() {
  const { createCanvas } = req('@napi-rs/canvas');
  const c = createCanvas(1200, 630);
  c.getContext('2d').fillRect(0, 0, 1200, 630);
  return {
    'logo-dark.svg': MARK_DARK, 'logo-light.svg': MARK, 'mark-only.svg':
      MARK, 'favicon.svg': MARK, 'og-image.png': c.toBuffer('image/png'),
    'logo-horizontal-en.svg': lockup('0 0 300 100', 0, 25, 70),
    'logo-horizontal-ar.svg': lockup('0 0 300 100', 0, 25, 70),
    'logo-stacked-en.svg': svg('0 0 100 100', ring(INK)),
    'logo-stacked-ar.svg': svg('0 0 100 100', ring(INK)),
    'app-icon.svg': svg('0 0 100 100', `<g transform="translate(17.5 17.5) `
      + `scale(0.65)">${ring(INK)}</g>`),
    'wordmark-en.svg': WORD_EN, 'wordmark-ar.svg': WORD_AR,
  };
}

/** A delivery that passes every gate. */
export function cleanDelivery() {
  const files = kitFiles();
  const manifest = { version: '1.0.0', files: Object.fromEntries(
    ['logo-dark.svg', 'logo-light.svg', 'mark-only.svg', 'favicon.svg',
      'og-image.png'].map((f) => [f, sha(files[f])])) };
  return { master: MARK, wordmark: WORD_EN, light: MARK, dark: MARK_DARK,
    files, palette: COLOUR_ROWS, manifest, guide: GUIDE,
    mark: { id: 'ring-bespoke', tags: [] }, route: { sector: 'general' },
    client: 'client-a', spec: { origin: 'drawn', weight: 700,
      cut: { kind: 'optical-cut', note: 'gold dot offset 1.5 units' } },
    library: [], delivered: [] };
}
