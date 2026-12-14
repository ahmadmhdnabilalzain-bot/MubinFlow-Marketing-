// Static poster: the same strands, frozen at t = 0, as inline SVG.
import { COUNT, strand, strandY } from '../src/strands.mjs';

const W = 1600;
const H = 900;
const GATE = 0.66;
const sx = (x) => ((x / 1.6) * 0.5 + 0.5) * W;
const sy = (y) => (0.5 - y * 0.5) * H;

function pathFor(p) {
  const pts = [];
  const g = (GATE * 2 - 1) * 1.6;
  for (let k = 0; k <= 44; k++) {
    const x = -1.7 + (k / 44) * 3.4;
    const y = strandY(p, x, 0, g, 0.7);
    pts.push(`${sx(x).toFixed(0)} ${sy(y).toFixed(0)}`);
  }
  return `M${pts[0]}L${pts.slice(1).join(' ')}`;
}

// Shapes only, so the mirrored RTL poster never flips a word.
function cardsSvg() {
  const card = (x, y, fill, op, bars, tick) => {
    const b = bars.map((h, i) => `<rect x="${x + 22 + i * 36}" `
      + `y="${y + 190 - h}" width="22" height="${h}" rx="4" `
      + 'fill="#0b6b57"/>').join('');
    const t = tick ? `<circle cx="${x + 160}" cy="${y + 8}" r="22" `
      + 'fill="#4fbfa3"/><path d="M' + `${x + 150} ${y + 8}l8 8 `
      + 'l14-16" fill="none" stroke="#10151c" stroke-width="5" '
      + 'stroke-linecap="round"/>' : '';
    return `<g opacity="${op}"><rect x="${x}" y="${y}" width="170" `
      + `height="212" rx="16" fill="${fill}"/>${b}${t}</g>`;
  };
  return card(640, 250, '#f4f6f8', 0.2, [60, 100, 80], 0)
    + card(790, 540, '#f4f6f8', 0.2, [40, 70, 110], 0)
    + card(1240, 170, '#f4f6f8', 0.95, [70, 110, 150], 1)
    + card(1330, 520, '#0b6b57', 0.95, [], 1);
}

export function posterSvg() {
  const paths = [];
  for (let i = 0; i < COUNT; i++) {
    const p = strand(i);
    const o = (0.22 + 0.5 * p.ph).toFixed(2);
    paths.push(`<path d="${pathFor(p)}" opacity="${o}"/>`);
  }
  const gx = GATE * W - 52;
  return `<svg class="poster-svg" viewBox="0 0 ${W} ${H}" `
    + 'preserveAspectRatio="xMidYMid slice" aria-hidden="true" '
    + 'focusable="false"><defs>'
    + '<linearGradient id="gl" x1="0" x2="1"><stop offset="0" '
    + 'stop-color="#f4f6f8" stop-opacity=".16"/><stop offset=".5" '
    + 'stop-color="#4fbfa3" stop-opacity=".07"/><stop offset="1" '
    + 'stop-color="#f4f6f8" stop-opacity=".14"/></linearGradient>'
    + '<radialGradient id="gb" cx=".66" cy=".5" r=".6"><stop '
    + 'offset="0" stop-color="#4fbfa3" stop-opacity=".16"/><stop '
    + 'offset="1" stop-color="#4fbfa3" stop-opacity="0"/>'
    + '</radialGradient></defs>'
    + `<rect width="${W}" height="${H}" fill="url(#gb)"/>`
    + '<g fill="none" stroke="#4fbfa3" stroke-width="1.6" '
    + `stroke-linecap="round">${paths.join('')}</g>`
    + `<g>${cardsSvg()}</g>`
    + `<rect x="${gx}" y="90" width="104" height="720" `
    + 'rx="46" fill="url(#gl)" stroke="#f4f6f8" '
    + 'stroke-opacity=".34" stroke-width="1.2" '
    + `transform="rotate(3 ${GATE * W} ${H / 2})"/></svg>`;
}
