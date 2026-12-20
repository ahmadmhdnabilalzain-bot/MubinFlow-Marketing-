// A 3 by 5 pixel font for the tracking labels: capitals, digits and a
// few marks. Each glyph is five rows of three bits, row by row.
const GLYPHS: Record<string, string> = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111',
  '3': '111001111001111', '4': '101101111001001', '5': '111100111001111',
  '6': '111100111101111', '7': '111001001001001', '8': '111101111101111',
  '9': '111101111001111', A: '010101111101101', B: '110101110101110',
  C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101',
  L: '100100100100111', M: '101111111101101', N: '110101101101101',
  O: '010101101101010', P: '110101110100100', Q: '010101101111011',
  R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101',
  X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
  '.': '000000000000010', '-': '000000111000000', ':': '000010000010000',
  '%': '101001010100101', '#': '101111101111101', '/': '001001010100100',
  ' ': '000000000000000',
};

export const GLYPH_W = 3;
export const GLYPH_H = 5;

/** The pixels of a glyph as [column, row] pairs; unknown marks are a
 * blank. */
export function glyphPixels(ch: string): Array<[number, number]> {
  const bits = GLYPHS[ch.toUpperCase()] ?? GLYPHS[' ']!;
  const out: Array<[number, number]> = [];
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === '1') out.push([i % GLYPH_W, Math.floor(i / GLYPH_W)]);
  }
  return out;
}

/** Width in pixels of a line of text at a scale. */
export const textWidth = (s: string, scale: number): number =>
  s.length ? (s.length * (GLYPH_W + 1) - 1) * scale : 0;
