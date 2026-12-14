// Flat glyphs of each form: list icons and chapter icons when the 3D
// view is off. Pure strings, so the page builder can inline them.

// Each glyph fits a 100 by 100 box with its base on y = 100.
const R = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const P = (d) => `<path d="${d}"/>`;

const GLYPHS = {
  tiers: [R(8, 80, 84, 12), R(15, 62, 70, 12), R(22, 44, 56, 12),
    R(29, 26, 42, 12), R(37, 10, 26, 10)].join(''),
  shield: P('M50 4C62 14 80 16 90 18V50C90 74 70 90 50 98'
    + 'C30 90 10 74 10 50V18C20 16 38 14 50 4Z'),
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
  building: [R(28, 14, 44, 84), R(36, 24, 8, 8), R(56, 24, 8, 8),
    R(36, 44, 8, 8), R(56, 44, 8, 8), R(44, 74, 12, 24),
    R(6, 92, 88, 6)].join(''),
  factory: [P('M8 98V52L30 38V52L52 38V52L74 38V98Z'),
    R(80, 12, 10, 86), R(4, 92, 92, 6)].join(''),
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
