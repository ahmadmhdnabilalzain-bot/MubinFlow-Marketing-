// Static poster: the same strands, frozen at t = 0, as inline SVG.
import { COUNT, strand, strandY } from '../src/strands.mjs';

const W = 1600;
const H = 900;
const GATE = 0.64;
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

export function posterSvg() {
  const paths = [];
  for (let i = 0; i < COUNT; i++) {
    const p = strand(i);
    const o = (0.22 + 0.5 * p.ph).toFixed(2);
    paths.push(`<path d="${pathFor(p)}" opacity="${o}"/>`);
  }
  const gx = GATE * W - 92;
  return `<svg class="poster-svg" viewBox="0 0 ${W} ${H}" `
    + 'preserveAspectRatio="xMidYMid slice" aria-hidden="true" '
    + 'focusable="false"><defs>'
    + '<linearGradient id="gl" x1="0" x2="1"><stop offset="0" '
    + 'stop-color="#f4f6f8" stop-opacity=".16"/><stop offset=".5" '
    + 'stop-color="#4fbfa3" stop-opacity=".07"/><stop offset="1" '
    + 'stop-color="#f4f6f8" stop-opacity=".14"/></linearGradient>'
    + '<radialGradient id="gb" cx=".64" cy=".5" r=".6"><stop '
    + 'offset="0" stop-color="#4fbfa3" stop-opacity=".16"/><stop '
    + 'offset="1" stop-color="#4fbfa3" stop-opacity="0"/>'
    + '</radialGradient></defs>'
    + `<rect width="${W}" height="${H}" fill="url(#gb)"/>`
    + '<g fill="none" stroke="#4fbfa3" stroke-width="1.6" '
    + `stroke-linecap="round">${paths.join('')}</g>`
    + `<rect x="${gx}" y="-40" width="184" height="${H + 80}" `
    + 'rx="26" fill="url(#gl)" stroke="#f4f6f8" '
    + 'stroke-opacity=".34" stroke-width="1.2" '
    + `transform="rotate(3 ${GATE * W} ${H / 2})"/></svg>`;
}
