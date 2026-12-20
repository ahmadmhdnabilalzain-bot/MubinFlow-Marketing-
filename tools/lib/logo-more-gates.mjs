// Logo bans (LEDGER 4ta) that read a delivered mark's SVG and that the
// logo gates of W-N3 do not list: stroke weights (26), proportions (31),
// fragments (32), accidental ellipses (47), filters (53 to 55),
// distorted type (78), the square avatar (138), and a logo <img> with a
// hard-coded size (148). `detect({ text })` returns [{ line, why }]; each
// gate has its planted fault in tools/logo-more-gates.test.mjs.
import { gate, matches, R } from './rules-gate-kit.mjs';

const vb = (t) => R('i',
  String.raw`viewBox\s*=\s*["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.`,
  String.raw`]+)[\s,]+([\d.]+)`)
  .exec(t);
const svg = (inner, box = '0 0 100 100') => `<svg viewBox="${box}">`
  + `${inner}</svg>`;

function strokes({ text }) {
  const w = new Set([...text.matchAll(/stroke-width\s*[=:]\s*["']?([\d.]+)/g)]
    .map((m) => +m[1]));
  return w.size > 1 ? [{ line: 1,
    why: `${w.size} stroke weights in one mark: ${[...w].join(', ')}` }] : [];
}

function aspect({ text }) {
  const m = vb(text);
  if (!m) return [];
  const r = +m[1] / +m[2];
  return r > 5 || r < 0.25 ? [{ line: 1,
    why: `proportion ${r.toFixed(2)}:1 breaks a navbar` }] : [];
}

function avatar({ text, rel }) {
  const m = vb(text);
  return /avatar/i.test(rel) && m && Math.abs(+m[1] - +m[2]) > 0.5
    ? [{ line: 1, why: 'a social avatar must be square' }] : [];
}

const SHAPES = /<(path|circle|rect|ellipse|polygon|polyline|line)\b/gi;
const fragments = ({ text }) => {
  const n = (text.match(SHAPES) ?? []).length;
  return n > 15 ? [{ line: 1, why: `${n} separate shapes in one mark` }] : [];
};

const ellipse = ({ text }) => matches(text, /<ellipse\b[^>]*>/gi,
  'an ellipse a few per cent off a circle', (m) => {
    const rx = +/\brx\s*=\s*["']([\d.]+)/.exec(m[0])?.[1];
    const ry = +/\bry\s*=\s*["']([\d.]+)/.exec(m[0])?.[1];
    const d = Math.abs(rx - ry) / Math.max(rx, ry);
    return rx > 0 && ry > 0 && d > 0.005 && d < 0.08;
  });

const filters = ({ text }) => matches(text,
  /<filter\b|<fe(?:GaussianBlur|DropShadow|Specular|Diffuse)|\bfilter\s*=/gi,
  'a filter (shadow, glow, bevel or emboss) in the master mark');

const textDistort = ({ text }) => matches(text, /<text\b[^>]*>/gi,
  'type stretched, squeezed or skewed', (m) => /skew|textLength|lengthAdjust/
    .test(m[0]) || scaleUneven(m[0]));
function scaleUneven(tag) {
  const s = /scale\(\s*([\d.-]+)[\s,]+([\d.-]+)\s*\)/.exec(tag);
  return !!s && Math.abs(+s[1] - +s[2]) > 0.001;
}

const logoImg = ({ text }) => matches(text, /<img\b[^>]*>/gi,
  'a logo with both width and height hard-coded',
  (m) => /logo/i.test(m[0]) && /\bwidth\s*=/.test(m[0])
    && /\bheight\s*=/.test(m[0]));

export const LOGO_MORE = [
  gate('logo-strokes', '4ta-26', ['.svg'],
    'One stroke weight in a mark.', strokes,
    svg('<path stroke-width="2"/><path stroke-width="5"/>'),
    svg('<path stroke-width="2"/><path stroke-width="2"/>')),
  gate('logo-aspect', '4ta-31', ['.svg'],
    'A mark is not wider than 5:1 or taller than 1:4.', aspect,
    svg('<path/>', '0 0 600 80'), svg('<path/>', '0 0 300 100')),
  gate('logo-avatar-square', '4ta-138', ['.svg'],
    'A social avatar mark is square.', avatar,
    { ext: '.svg', rel: 'avatar.svg', text: svg('<path/>', '0 0 200 100') },
    { ext: '.svg', rel: 'avatar.svg', text: svg('<path/>', '0 0 200 200') }),
  gate('logo-fragments', '4ta-32', ['.svg'],
    'A mark has at most 15 separate shapes.', fragments,
    svg('<circle/>'.repeat(16)), svg('<circle/>'.repeat(5))),
  gate('logo-ellipse', '4ta-47', ['.svg'],
    'No circle squeezed into a near ellipse.', ellipse,
    svg('<ellipse rx="50" ry="49"/>'), svg('<ellipse rx="50" ry="50"/>')),
  gate('logo-filters', '4ta-53', ['.svg'],
    'No filters in the master mark.', filters,
    svg('<filter id="f"><feGaussianBlur/></filter>'), svg('<path/>')),
  gate('logo-text-distort', '4ta-78', ['.svg'],
    'Type is never stretched or skewed.', textDistort,
    svg('<text transform="scale(1.2 1)">A</text>'),
    svg('<text transform="scale(1 1)">A</text>')),
  gate('logo-img-size', '4ta-148', ['.html', '.tsx'],
    'A logo image sets one size and lets the other follow.', logoImg,
    '<img src="/logo.svg" width="180" height="40">',
    '<img src="/logo.svg" width="180" style="height:auto">'),
];
