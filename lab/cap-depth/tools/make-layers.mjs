// Draws the seven artwork layers as self-made SVG (licence: see LICENCE).
// Run: node tools/make-layers.mjs  -> public/layers/*.svg
import fs from 'node:fs';

const W = 1600;
const H = 900;
const OUT = new URL('../public/layers/', import.meta.url);

// Deterministic wave sum: no Math.random so the output is stable.
const wave = (x, seed, amp, freq) =>
  amp * (Math.sin(x * freq + seed) * 0.6 +
    Math.sin(x * freq * 2.3 + seed * 1.7) * 0.3 +
    Math.sin(x * freq * 5.1 + seed * 2.9) * 0.1);

function ridge(base, seed, amp, freq) {
  const pts = [];
  for (let x = 0; x <= W; x += 16) {
    pts.push(`${x},${(base + wave(x, seed, amp, freq)).toFixed(1)}`);
  }
  return `M0,${H} L${pts.join(' L')} L${W},${H} Z`;
}

const svg = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" ` +
  `width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ` +
  `preserveAspectRatio="xMidYMax slice">` +
  `${defs}${body}</svg>\n`;

const grad = (id, stops, extra = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${extra}>` + stops.map(([o, c, a = 1]) =>
    `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') +
  '</linearGradient>';

function stars() {
  let s = '';
  for (let i = 0; i < 70; i++) {
    const x = (i * 331) % W;
    const y = (i * 197) % 420;
    const r = 0.6 + (i % 3) * 0.4;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4e0" ` +
      `opacity="${0.25 + (i % 5) * 0.12}"/>`;
  }
  return s;
}

// Silhouette kinds: slab, stepped crown, tapered spire, curved prow.
function tower(x, w, h, kind) {
  const b = 640;
  const t = b - h;
  const mid = x + w / 2;
  if (kind === 0) return `<path d="M${x},${b} V${t} H${x + w} V${b}Z"/>`;
  if (kind === 1) {
    return `<path d="M${x},${b} V${t + 40} H${x + w * 0.2} V${t + 14} ` +
      `H${x + w * 0.4} V${t} H${x + w * 0.6} V${t + 14} ` +
      `H${x + w * 0.8} V${t + 40} H${x + w} V${b}Z"/>`;
  }
  if (kind === 2) {
    return `<path d="M${x},${b} V${t + 90} L${mid - 2},${t - 60} ` +
      `L${mid + 2},${t - 60} L${x + w},${t + 90} V${b}Z"/>`;
  }
  return `<path d="M${x},${b} V${t + 30} Q${x},${t} ${x + w},${t - 20} ` +
    `V${b}Z"/>`;
}

function towers() {
  const rows = [[34, 180, 1], [26, 120, 0], [44, 330, 2], [30, 210, 3],
    [52, 150, 0], [28, 380, 2], [36, 230, 1], [58, 170, 3],
    [30, 290, 0], [40, 360, 2], [32, 200, 1], [48, 140, 3], [26, 250, 0]];
  let x = 300;
  let body = '';
  for (const [w, h, k] of rows) {
    body += tower(x, w, h, k);
    x += w + 12 + (h % 30);
  }
  return body;
}

const layers = {
  sky: svg(`<rect width="${W}" height="${H}" fill="url(#g)"/>${stars()}`,
    grad('g', [[0, '#17163a'], [0.45, '#4d3569'], [0.78, '#c8647a'],
      [1, '#f0a070']])),
  sun: svg('<circle cx="1080" cy="610" r="320" fill="url(#h)"/>' +
    '<circle cx="1080" cy="610" r="92" fill="#ffd9a6"/>',
  '<radialGradient id="h">' +
    '<stop offset="0" stop-color="#ffc58a" stop-opacity=".75"/>' +
    '<stop offset="1" stop-color="#ffc58a" stop-opacity="0"/>' +
    '</radialGradient>'),
  far: svg(`<path d="${ridge(650, 1.2, 55, 0.005)}" fill="#8a4f79"/>`),
  city: svg(`<g fill="url(#t)">${towers()}</g>` +
    `<path d="${ridge(690, 2.4, 20, 0.008)}" fill="#6a4073"/>`,
    grad('t', [[0, '#5a3669'], [0.7, '#7a4a78'], [1, '#a35d7c']])),
  haze: svg(`<rect y="500" width="${W}" height="260" fill="url(#z)"/>`,
    grad('z', [[0, '#f0a98a', 0], [0.6, '#f0a98a', 0.5],
      [1, '#f0a98a', 0]])),
  mid: svg(`<path d="${ridge(730, 3.1, 70, 0.0042)}" fill="#46285c"/>`),
  near: svg(`<path d="${ridge(800, 5.3, 60, 0.0036)}" fill="#2a1840"/>`),
  fore: svg(`<path d="${ridge(860, 7.7, 34, 0.006)}" fill="#120a20"/>` +
    '<g fill="#120a20">' + blades() + '</g>'),
};

function blades() {
  let s = '';
  for (let i = 0; i < 46; i++) {
    const x = (i * 71) % W;
    const y = 880 - ((i * 13) % 7) * 6;
    const h = 40 + ((i * 29) % 70);
    const lean = ((i * 17) % 40) - 20;
    s += `<path d="M${x},${y} Q${x + lean / 2},${y - h / 2} ` +
      `${x + lean},${y - h} Q${x + 4},${y - h / 2} ${x + 7},${y}Z"/>`;
  }
  return s;
}

fs.mkdirSync(OUT, { recursive: true });
for (const [name, body] of Object.entries(layers)) {
  fs.writeFileSync(new URL(`${name}.svg`, OUT), body);
  console.log(name, body.length, 'bytes');
}
