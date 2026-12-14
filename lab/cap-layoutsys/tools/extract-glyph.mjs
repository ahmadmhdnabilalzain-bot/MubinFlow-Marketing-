// Extract the noon (U+0646) outline from Noto Kufi Arabic into JSON.
// Run once: node tools/extract-glyph.mjs  (writes hero/src/noon.json)
import fs from 'node:fs';
import opentype from 'opentype.js';

const FILE = 'node_modules/@fontsource/noto-kufi-arabic/files/'
  + 'noto-kufi-arabic-arabic-800-normal.woff';
const font = opentype.parse(fs.readFileSync(FILE).buffer.slice(0));
const glyph = font.charToGlyph('ن');
const path = glyph.getPath(0, 0, font.unitsPerEm);
const bb = path.getBoundingBox();
const out = { upm: font.unitsPerEm, bbox: bb, commands: path.commands };
fs.writeFileSync('hero/src/noon.json', JSON.stringify(out));
console.log('noon', glyph.name, 'commands', path.commands.length, bb);
