// Static poster: the same strands, frozen, plus real cards, as inline
// SVG. Two drawings (landscape, portrait), each already mirrored for
// Arabic, so CSS never flips or rotates a word.
import { COUNT, strand, strandY } from '../src/strands.mjs';
import { pcard } from './poster-cards.mjs';

const GATE = 0.66; const GP = 0.75;
const defs = (s) => '<defs><linearGradient id="gl' + s + '" x1="0" x2="'
  + (s === 'p' ? 0 : 1) + '" y1="0" y2="' + (s === 'p' ? 1 : 0)
  + '"><stop offset="0" stop-color="#f4f6f8" stop-opacity=".18"/>'
  + '<stop offset=".5" stop-color="#4fbfa3" stop-opacity=".07"/>'
  + '<stop offset="1" stop-color="#f4f6f8" stop-opacity=".14"/>'
  + '</linearGradient><linearGradient id="gp' + s + '" x1="0" y1="0" '
  + 'x2="1" y2="1"><stop offset="0" stop-color="#0b6b57"/>'
  + '<stop offset="1" stop-color="#10151c"/></linearGradient>'
  + '<linearGradient id="shade' + s + '" x1="0" y1="0" x2="1" y2="1">'
  + '<stop offset="0" stop-color="#fff" stop-opacity=".24"/>'
  + '<stop offset=".45" stop-color="#fff" stop-opacity="0"/>'
  + '<stop offset="1" stop-color="#000" stop-opacity=".26"/>'
  + '</linearGradient><filter id="sh' + s + '" x="-20%" y="-20%" '
  + 'width="140%" height="150%"><feDropShadow dx="0" dy="12" '
  + 'stdDeviation="9" flood-color="#000" flood-opacity=".55"/>'
  + '</filter><clipPath id="cc' + s + '"><rect width="200" height="250" '
  + 'rx="16"/></clipPath></defs>';

function paths(map, g) {
  const out = [];
  for (let i = 0; i < COUNT; i++) {
    const p = strand(i); const pts = [];
    for (let k = 0; k <= 44; k++) {
      const x = -1.7 + (k / 44) * 3.4;
      const [X, Y] = map(x, strandY(p, x, 0, g, 0.7));
      pts.push(`${X.toFixed(0)} ${Y.toFixed(0)}`);
    }
    const o = (0.22 + 0.5 * p.ph).toFixed(2);
    out.push(`<path d="M${pts.join('L')}" opacity="${o}"/>`);
  }
  return out.join('');
}

const fix = (s, suf) => s.replace(/url\(#(gp|shade|sh|cc)\)/g,
  (m, n) => `url(#${n}${suf})`);

function wrap(vb, suf, body) {
  return `<svg class="poster-${suf}" viewBox="${vb}" `
    + 'preserveAspectRatio="xMidYMid slice" aria-hidden="true" '
    + `focusable="false">${defs(suf)}${body}</svg>`;
}

function landscape(c, rtl) {
  const W = 1600; const H = 900; const m = (x) => (rtl ? W - x : x);
  const map = (x, y) => [m(((x / 1.6) * 0.5 + 0.5) * W), (0.5 - y * 0.5) * H];
  const cx = (x, w) => (rtl ? W - x - w : x);
  const cards = [['logo', 770, 200, 0.95, 0], ['ad', 860, 520, 0.95, 0],
    ['post', 1170, 150, 1, 1], ['ad', 1240, 500, 1, 1]].map(([k, x, y, o, t]) =>
    pcard(k, c, rtl, cx(x, 180), y, 0.9, o, t ? 168 : 0)).join('');
  const gx = m(GATE * W) - 52;
  return wrap(`0 0 ${W} ${H}`, 'l', fix(`<rect width="${W}" height="${H}" `
    + 'fill="#10151c"/><g fill="none" stroke="#4fbfa3" stroke-width="1.6" '
    + `stroke-linecap="round">${paths(map, (GATE * 2 - 1) * 1.6)}</g>${cards}`
    + `<rect x="${gx}" y="90" width="104" height="720" rx="46" `
    + 'fill="url(#gl)" stroke="#f4f6f8" stroke-opacity=".34" '
    + `transform="rotate(${rtl ? -3 : 3} ${m(GATE * W)} 450)"/>`, 'l')
    .replace('url(#gl)', 'url(#gll)'));
}

function portrait(c, rtl) {
  const W = 900; const H = 1600;
  const map = (x, y) => [(0.5 + y * 0.5) * W, (x * 0.5 + 0.5) * H];
  const cards = [['logo', 100, 860, 0.95, 0], ['ad', 540, 930, 0.95, 0],
    ['post', 100, 1280, 1, 1], ['ad', 540, 1250, 1, 1]].map(([k, x, y, o, t]) =>
    pcard(k, c, rtl, x, y, 1.05, o, t ? 168 : 0)).join('');
  const gy = GP * H;
  return wrap(`0 0 ${W} ${H}`, 'p', fix(`<rect width="${W}" height="${H}" `
    + 'fill="#10151c"/><g fill="none" stroke="#4fbfa3" stroke-width="2.4" '
    + `stroke-linecap="round">${paths(map, GP * 2 - 1)}</g>${cards}`
    + `<rect x="40" y="${gy - 52}" width="820" height="104" rx="46" `
    + 'fill="url(#glp)" stroke="#f4f6f8" stroke-opacity=".34"/>', 'p'));
}

export function posterSvg(c) {
  const rtl = c.dir === 'rtl';
  return landscape(c, rtl) + portrait(c, rtl);
}
