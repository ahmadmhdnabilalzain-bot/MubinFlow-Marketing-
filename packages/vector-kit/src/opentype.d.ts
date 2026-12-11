declare module "opentype.js" {
  export interface Font {
    unitsPerEm: number; ascender: number; descender: number;
    charToGlyph(c: string): Glyph;
    getAdvanceWidth(text: string, size: number): number;
  }
  export interface Glyph {
    getBoundingBox(): { x1: number; y1: number; x2: number; y2: number };
    getPath(x: number, y: number, size: number):
      { toPathData(d?: number): string };
  }
  export function parse(buf: ArrayBuffer): Font;
  const def: { parse: typeof parse };
  export default def;
}
