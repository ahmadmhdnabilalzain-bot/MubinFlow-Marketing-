// Does a font have a glyph for a character? Read from the font file's
// own cmap, so a missing glyph stops the render instead of silently
// falling back to some other font (this container has no Arabic
// fallback font at all). WOFF2 is parsed here: the cmap table is
// stored as is, inside one brotli stream.
import fs from 'node:fs';
import zlib from 'node:zlib';

const TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post',
  'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC',
  'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE',
  'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR',
  'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar',
  'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort',
  'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat',
  'Sill'];

function base128(b: Buffer, at: { i: number }): number {
  let v = 0;
  for (let k = 0; k < 5; k++) {
    const byte = b[at.i++] as number;
    v = v * 128 + (byte & 0x7f);
    if (!(byte & 0x80)) return v;
  }
  throw new Error('bad UIntBase128 in font');
}

/** The cmap table bytes of a WOFF2 file. */
export function woff2Cmap(buf: Buffer): Buffer {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not WOFF2');
  const n = buf.readUInt16BE(12);
  const packed = buf.readUInt32BE(20);
  const at = { i: 48 };
  const tables: { tag: string; len: number }[] = [];
  for (let t = 0; t < n; t++) {
    const flags = buf[at.i++] as number;
    const idx = flags & 0x3f;
    const tag = idx === 63 ? buf.toString('latin1', at.i, (at.i += 4))
      : (TAGS[idx] as string);
    const orig = base128(buf, at);
    const version = flags >> 6;
    const glyfLoca = tag === 'glyf' || tag === 'loca';
    const transformed = glyfLoca ? version === 0 : version !== 0;
    tables.push({ tag, len: transformed ? base128(buf, at) : orig });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(at.i, at.i + packed));
  let off = 0;
  for (const t of tables) {
    if (t.tag === 'cmap') return data.subarray(off, off + t.len);
    off += t.len;
  }
  throw new Error('font has no cmap');
}

function format4(c: Buffer, o: number, cp: number): boolean {
  const segX2 = c.readUInt16BE(o + 6);
  const ends = o + 14;
  const starts = ends + segX2 + 2;
  const deltas = starts + segX2;
  const ranges = deltas + segX2;
  for (let s = 0; s < segX2 / 2; s++) {
    if (cp > c.readUInt16BE(ends + 2 * s)) continue;
    if (cp < c.readUInt16BE(starts + 2 * s)) return false;
    const ro = c.readUInt16BE(ranges + 2 * s);
    if (ro === 0) {
      return ((cp + c.readInt16BE(deltas + 2 * s)) & 0xffff) !== 0;
    }
    const where = ranges + 2 * s + ro
      + 2 * (cp - c.readUInt16BE(starts + 2 * s));
    return where + 2 <= c.length && c.readUInt16BE(where) !== 0;
  }
  return false;
}

function format12(c: Buffer, o: number, cp: number): boolean {
  const groups = c.readUInt32BE(o + 12);
  for (let g = 0; g < groups; g++) {
    const at = o + 16 + 12 * g;
    if (cp >= c.readUInt32BE(at) && cp <= c.readUInt32BE(at + 4)) return true;
  }
  return false;
}

/** A function that says whether a font file has a glyph for a code point. */
export function glyphTest(file: string): (cp: number) => boolean {
  const c = woff2Cmap(fs.readFileSync(file));
  const subs: number[] = [];
  for (let t = 0; t < c.readUInt16BE(2); t++) {
    subs.push(c.readUInt32BE(4 + 8 * t + 4));
  }
  return (cp) => subs.some((o) => {
    const fmt = c.readUInt16BE(o);
    if (fmt === 4) return cp <= 0xffff && format4(c, o, cp);
    if (fmt === 12) return format12(c, o, cp);
    return false;
  });
}

/** Characters that are drawn and so need a glyph (not spaces, breaks or
 * the invisible marks that shape text). */
export function drawn(text: string): number[] {
  const out = new Set<number>();
  for (const ch of text) {
    const cp = ch.codePointAt(0) as number;
    if (/[\s​-‏‪-‮⁦-⁩]/.test(ch)) continue;
    out.add(cp);
  }
  return [...out];
}
