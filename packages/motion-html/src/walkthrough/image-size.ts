// The pixel size of a PNG or WebP file, read from its header, so a
// screen capture is laid out without an image library.
import { readFileSync } from "node:fs";

export type ImageSize = { w: number; h: number };

function png(b: Buffer): ImageSize | null {
  const sig = b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  return sig ? { w: b.readUInt32BE(16), h: b.readUInt32BE(20) } : null;
}

function webp(b: Buffer): ImageSize | null {
  if (b.toString("ascii", 0, 4) !== "RIFF"
    || b.toString("ascii", 8, 12) !== "WEBP") return null;
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") {
    return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  }
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { w: 1 + (bits & 0x3fff), h: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (kind === "VP8 ") {
    return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

export function imageSize(file: string): ImageSize {
  const b = readFileSync(file);
  const s = png(b) ?? webp(b);
  if (!s || s.w < 1 || s.h < 1) {
    throw new Error(`${file}: not a PNG or WebP screen capture`);
  }
  return s;
}
