// The designed static poster: the same ring as the 3D scene, drawn as
// flat silhouettes in SVG. Pure strings, so the page builder can inline
// it. It is what the visitor sees before the canvas arrives, and for
// good with reduced motion, no WebGL or a weak GPU.
import { ringLayout } from './layout.js';

// Each glyph fits a 100 by 100 box with its base on y = 100.
const R = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const P = (d) => `<path d="${d}"/>`;

const GLYPHS = {
  tiers: [R(8, 80, 84, 12), R(15, 62, 70, 12), R(22, 44, 56, 12),
    R(29, 26, 42, 12), R(37, 10, 26, 10)].join(''),
  arcs: [R(47, 28, 6, 72), R(30, 92, 40, 8),
    P('M22 52A28 28 0 0 1 78 52'), P('M10 56A40 40 0 0 1 90 56'),
    P('M34 48A16 16 0 0 1 66 48')].join(''),
  frame: [R(12, 72, 6, 28), R(44, 44, 6, 56), R(76, 20, 6, 80),
    R(8, 70, 40, 5), R(40, 42, 40, 5), R(72, 18, 22, 5),
    R(66, 6, 30, 4), R(68, 6, 4, 14)].join(''),
  columns: [P('M6 30L50 8L94 30Z'), R(10, 34, 80, 6),
    R(14, 44, 9, 44), R(31, 44, 9, 44), R(46, 44, 9, 44),
    R(63, 44, 9, 44), R(77, 44, 9, 44), R(6, 90, 88, 8)].join(''),
  stage: [R(10, 36, 8, 62), R(82, 36, 8, 62), R(6, 92, 88, 6),
    P('M14 38A36 36 0 0 1 86 38'), R(18, 40, 64, 4),
    R(26, 46, 8, 10), R(46, 46, 8, 10), R(66, 46, 8, 10)].join(''),
  dome: [P('M12 70A38 38 0 0 1 88 70Z'), R(47, 24, 6, 6),
    R(6, 72, 88, 7), R(42, 80, 16, 18), R(8, 86, 14, 10),
    R(78, 86, 14, 10)].join(''),
};

export function glyph(form, cls = '') {
  return `<g class="g ${cls}">${GLYPHS[form] || GLYPHS.tiers}</g>`;
}

export function glyphIcon(form, status) {
  return `<svg class="icon icon-${status}" viewBox="0 0 100 100" `
    + `aria-hidden="true" focusable="false">${glyph(form)}</svg>`;
}

// Compose the ring in 2D. `wide` suits landscape, otherwise portrait.
function scene(sectors, names, rtl, wide) {
  const W = wide ? 1200 : 600;
  const H = wide ? 720 : 760;
  const cx = wide ? (rtl ? 380 : 820) : 300;
  const cy = wide ? 390 : 470;
  const rx = wide ? 290 : 250;
  const ry = wide ? 120 : 130;
  const base = wide ? 84 : 92;
  const pos = ringLayout(sectors, rtl).map((p, i) => {
    const depth = (Math.sin(p.angle) + 1) / 2; // 0 far .. 1 near
    return { i, depth, x: cx + Math.cos(p.angle) * rx,
      y: cy + Math.sin(p.angle) * ry, k: base * (0.62 + depth * 0.5) };
  }).sort((a, b) => a.depth - b.depth);
  const rings = [1, 0.62, 0.3].map((f) => `<ellipse cx="${cx}" cy="${cy}" `
    + `rx="${rx * f * 1.12}" ry="${ry * f * 1.12}" class="p-ring"/>`);
  const links = pos.map((p) => `<path class="p-link ${
    sectors[p.i].status}" d="M${cx} ${cy}Q${(cx + p.x) / 2} ${
    (cy + p.y) / 2 + 24} ${p.x} ${p.y}"/>`);
  const items = pos.map((p) => {
    const s = sectors[p.i];
    const sc = p.k / 100;
    const t = `translate(${(p.x - p.k / 2).toFixed(1)} ${
      (p.y - p.k * 0.9).toFixed(1)}) scale(${sc.toFixed(3)})`;
    const label = `<text class="p-label ${s.status}" x="${p.x.toFixed(1)}"`
      + ` y="${(p.y + 26 + p.depth * 8).toFixed(1)}" text-anchor="middle">`
      + `${names[s.id]}</text>`;
    return `<g class="p-item ${s.status}" opacity="${(0.55 + p.depth * 0.45)
      .toFixed(2)}"><ellipse class="p-glow" cx="${p.x.toFixed(1)}" `
      + `cy="${(p.y - p.k * 0.3).toFixed(1)}" rx="${(p.k * 0.8).toFixed(1)}"`
      + ` ry="${(p.k * 0.7).toFixed(1)}"/><g transform="${t}">`
      + `${glyph(s.form)}</g>${label}</g>`;
  });
  const core = `<circle class="p-core" cx="${cx}" cy="${cy}" r="9"/>`;
  return `<svg class="poster-svg ${wide ? 'wide' : 'tall'}" `
    + `viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" `
    + `aria-hidden="true" focusable="false">${rings.join('')}`
    + `${links.join('')}${core}${items.join('')}</svg>`;
}

export function posterMarkup(sectors, names, rtl) {
  return scene(sectors, names, rtl, true) + scene(sectors, names, rtl, false);
}
