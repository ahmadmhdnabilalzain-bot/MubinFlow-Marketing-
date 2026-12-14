// The size of a picture, read from its header: PNG, JPEG and WebP.
// Null where the header is not one of these or is cut short.
export type Size = { width: number; height: number };

const be32 = (b: Uint8Array, i: number) =>
  ((b[i]! << 24) | (b[i + 1]! << 16) | (b[i + 2]! << 8) | b[i + 3]!) >>> 0;
const le16 = (b: Uint8Array, i: number) => b[i]! | (b[i + 1]! << 8);
const le24 = (b: Uint8Array, i: number) => le16(b, i) | (b[i + 2]! << 16);
const ascii = (b: Uint8Array, i: number, n: number) =>
  String.fromCharCode(...b.subarray(i, i + n));

function png(b: Uint8Array): Size | null {
  if (b.length < 24 || ascii(b, 1, 3) !== "PNG") return null;
  return { width: be32(b, 16), height: be32(b, 20) };
}

function jpeg(b: Uint8Array): Size | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1]!;
    if (m === 0xff) { i++; continue; }
    const frame = m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m);
    if (frame) return { height: (b[i + 5]! << 8) | b[i + 6]!,
      width: (b[i + 7]! << 8) | b[i + 8]! };
    i += 2 + ((b[i + 2]! << 8) | b[i + 3]!);
  }
  return null;
}

function webp(b: Uint8Array): Size | null {
  if (b.length < 30 || ascii(b, 0, 4) !== "RIFF"
    || ascii(b, 8, 4) !== "WEBP") return null;
  const kind = ascii(b, 12, 4);
  if (kind === "VP8X") return { width: le24(b, 24) + 1,
    height: le24(b, 27) + 1 };
  if (kind === "VP8 ") return { width: le16(b, 26) & 0x3fff,
    height: le16(b, 28) & 0x3fff };
  if (kind === "VP8L") {
    const v = (b[21]! | (b[22]! << 8) | (b[23]! << 16) | (b[24]! << 24));
    return { width: (v & 0x3fff) + 1, height: ((v >>> 14) & 0x3fff) + 1 };
  }
  return null;
}

export function sizeOf(bytes: Uint8Array): Size | null {
  return png(bytes) ?? jpeg(bytes) ?? webp(bytes);
}
