// Convert an OFL font (ttf, otf or woff) into three.js typeface JSON,
// the format Font.generateShapes reads. Build-time only: needs
// opentype.js installed outside package.json (npm i --no-save).
// Usage: node tools/font-to-typeface.mjs in.woff out.typeface [chars]
import fs from 'node:fs';
import opentype from 'opentype.js';

const [src, out, chars] = process.argv.slice(2);
const set = chars ?? Array.from({ length: 95 }, (_, i) =>
  String.fromCharCode(32 + i)).join('') + '&@£éèü';
const buf = fs.readFileSync(src);
const font = opentype.parse(buf.buffer.slice(
  buf.byteOffset, buf.byteOffset + buf.byteLength));

function outline(glyph) {
  const parts = [];
  for (const c of glyph.getPath(0, 0, font.unitsPerEm).commands) {
    const y = (v) => Math.round(-v);
    const x = (v) => Math.round(v);
    if (c.type === 'M') parts.push('m', x(c.x), y(c.y));
    else if (c.type === 'L') parts.push('l', x(c.x), y(c.y));
    else if (c.type === 'Q') {
      parts.push('q', x(c.x), y(c.y), x(c.x1), y(c.y1));
    } else if (c.type === 'C') {
      parts.push('b', x(c.x), y(c.y), x(c.x1), y(c.y1), x(c.x2), y(c.y2));
    }
  }
  return parts.join(' ');
}

const glyphs = {};
for (const ch of new Set(set)) {
  const g = font.charToGlyph(ch);
  glyphs[ch] = { ha: Math.round(g.advanceWidth), o: outline(g) };
}
const json = {
  glyphs, familyName: font.names.fontFamily.en, resolution: font.unitsPerEm,
  ascender: font.ascender, descender: font.descender,
  underlinePosition: -100, underlineThickness: 50,
  boundingBox: { yMin: font.descender, yMax: font.ascender,
    xMin: 0, xMax: font.unitsPerEm },
  original_font_information: { licence: 'SIL OFL 1.1' },
};
fs.writeFileSync(out, JSON.stringify(json));
console.log(`${Object.keys(glyphs).length} glyphs -> ${out}`);
