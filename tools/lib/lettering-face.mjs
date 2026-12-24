// The faces a route may start from, and one line shaped by the real
// shaper (joins, marks, direction) into outlines, glyph by glyph.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const req = createRequire(new URL('../../packages/brand-kit/package.json',
  import.meta.url));
const fontkit = req('fontkit');
const at = (p) => fileURLToPath(new URL(`../../packages/${p}`,
  import.meta.url));
const LIB = (f) => at(`logo-library/fonts/${f}`);
const KIT = (f) => at(`brand-kit/fonts/${f}`);

export const FACES = { inter: KIT('Inter-Bold.otf'),
  poppins: LIB('Poppins-Bold.ttf'),
  'dm-serif': LIB('DMSerifDisplay-Regular.ttf'),
  abril: LIB('AbrilFatface-Regular.ttf'),
  bebas: LIB('BebasNeue-Regular.ttf'),
  archivo: LIB('ArchivoBlack-Regular.ttf'),
  script: LIB('GreatVibes-Regular.ttf'),
  blackletter: LIB('PirataOne-Regular.ttf'),
  // the heaviest of the family: beside a bold Latin face the Arabic
  // line must not look the lighter one (ban 142)
  arabic: KIT('NotoSansArabic-Black.ttf') };

export const isArabic = (s) => /[\u0600-\u06FF]/.test(s);

const cache = new Map();
function open(face) {
  if (!FACES[face]) throw new Error(`no such face: ${face}`);
  if (!cache.has(face)) {
    cache.set(face, fontkit.create(readFileSync(FACES[face])));
  }
  return cache.get(face);
}

const CMD = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q',
  bezierCurveTo: 'C', closePath: 'Z' };
/** A command as [letter, x, y, ...], moved to the pen, y down. */
const down = (c, dx, dy) => [CMD[c.command],
  ...c.args.map((v, i) => (i % 2 ? -(v + dy) : v + dx))];

/** { glyphs: [{ chars, cmds }], upm, cap, xHeight }, pen positions in. */
export function shapeName(face, name) {
  const font = open(face);
  const run = font.layout(name);
  let pen = 0;
  const glyphs = run.glyphs.map((g, i) => {
    const p = run.positions[i];
    const cmds = g.path.commands.map((c) => down(c, pen + p.xOffset,
      p.yOffset));
    pen += p.xAdvance;
    return { chars: String.fromCodePoint(...g.codePoints), cmds };
  }).filter((g) => g.cmds.length);
  const upm = font.unitsPerEm;
  return { glyphs, upm, cap: font.capHeight || upm * 0.7,
    xHeight: font.xHeight || upm * 0.5 };
}

export const dOf = (cmds) => cmds.map((c) => c[0]
  + c.slice(1).map((v) => Math.round(v * 100) / 100).join(' ')).join('');

/** The contours of a command list. */
export function contoursOf(cmds) {
  const out = [];
  for (const c of cmds) {
    if (c[0] === 'M') out.push([]);
    out.at(-1).push(c);
  }
  return out;
}

export function boxOf(cmds) {
  const xs = [], ys = [];
  for (const c of cmds) {
    for (let i = 1; i < c.length; i += 2) { xs.push(c[i]); ys.push(c[i + 1]); }
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs),
    y0: Math.min(...ys), y1: Math.max(...ys) };
}
