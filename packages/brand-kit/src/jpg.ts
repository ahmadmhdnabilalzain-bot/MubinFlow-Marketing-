// JPG: sRGB, baseline, three components, quality 90, always on the
// paper (a JPG cannot hold transparency). Encoded by jpeg-js (BSD-3).
// The check reads the marker segments and decodes the pixels back.
import jpeg from "jpeg-js";
import { type Check } from "./checks";
import { hexToRgb } from "./colour";
import type { Image } from "./raster";

export const JPG_QUALITY = 90;
export const JPG_WIDTHS = [600, 1200];

export function encodeJpg(im: Image, quality = JPG_QUALITY): Buffer {
  const r = jpeg.encode({ data: Buffer.from(im.data), width: im.w,
    height: im.h }, quality);
  return Buffer.from(r.data);
}

type Sof = { w: number; h: number; comps: number; progressive: boolean };

export function readSof(b: Buffer): Sof | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let p = 2;
  while (p + 4 < b.length) {
    if (b[p] !== 0xff) return null;
    const m = b[p + 1]!, len = b.readUInt16BE(p + 2);
    if (m >= 0xc0 && m <= 0xc2) {
      return { h: b.readUInt16BE(p + 5), w: b.readUInt16BE(p + 7),
        comps: b[p + 9]!, progressive: m === 0xc2 };
    }
    p += 2 + len;
  }
  return null;
}

const far = (a: number[], b: number[]) =>
  Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) +
    Math.abs(a[2]! - b[2]!);

export function jpgCheck(file: string, jpg: Buffer,
  want: { w: number; h: number; ground: string }): Check {
  const bad: string[] = [], sof = readSof(jpg);
  if (!sof) return { name: "jpg", ok: false,
    detail: [`${file}: not a JPEG`] };
  if (sof.w !== want.w || sof.h !== want.h) {
    bad.push(`${sof.w}x${sof.h}, wanted ${want.w}x${want.h}`);
  }
  if (sof.comps !== 3) bad.push(`${sof.comps} colour components, not 3`);
  if (jpg.includes(Buffer.from("Adobe"))) bad.push("an Adobe colour tag");
  const im = jpeg.decode(jpg, { useTArray: true, formatAsRGBA: true });
  const g = hexToRgb(want.ground);
  const px = (i: number) => [im.data[i * 4]!, im.data[i * 4 + 1]!,
    im.data[i * 4 + 2]!];
  if (far(px(0), g) > 12) bad.push("the corner is not the ground colour");
  let inked = 0;
  for (let i = 0; i < im.width * im.height; i++) {
    if (far(px(i), g) > 90) inked++;
  }
  if (inked === 0) bad.push("no artwork on the ground");
  return { name: "jpg", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${file}: ${b}`) :
      [`${file}: ${sof.w}x${sof.h}, sRGB, on the ground`] };
}
