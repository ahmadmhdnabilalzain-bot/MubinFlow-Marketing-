// Covers with a picture: the photograph fills the banner, a scrim of
// the brand's ink keeps the lockup readable, and the reversed lockup
// sits in the same safe box as on the plain covers. The picture is the
// client's or a made one; the kit never reads a file, the caller hands
// over decoded pixels. Rules, each a check: the lockup lies inside the
// safe box, and the ground under it holds at least 3:1 against the
// lockup's colour on all but a sliver of its pixels.
import jpeg from "jpeg-js";
import { type Check } from "./checks";
import { contrast, hexToRgb, rgbToHex } from "./colour";
import { type Cover, COVERS, coverLayers, inkOutside } from "./covers";
import type { Made } from "./kit-files";
import { type Image, render } from "./raster";
import { encodeJpg } from "./jpg";
import { groundHex } from "./svg";
import type { Identity } from "./types";

/** Decode a JPEG into RGBA pixels. */
export function readJpg(b: Buffer): Image {
  const d = jpeg.decode(b, { useTArray: true, formatAsRGBA: true });
  return { w: d.width, h: d.height, data: d.data as unknown as Uint8Array };
}

export const SCRIM = { inside: 0.82, outside: 0.12 };  // opacity
const SLIVER = 0.005;

/** The picture scaled to cover w x h, cropped to the middle. */
export function coverFit(src: Image, w: number, h: number,
  focusX = 0.5): Image {
  const k = Math.max(w / src.w, h / src.h);
  const sw = w / k, sh = h / k;
  const x0 = Math.min(src.w - sw, Math.max(0, (src.w - sw) * focusX));
  const y0 = (src.h - sh) / 2;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(src.w - 1, Math.floor(x0 + (x + 0.5) / k));
    const sy = Math.min(src.h - 1, Math.floor(y0 + (y + 0.5) / k));
    const o = (y * w + x) * 4, s = (sy * src.w + sx) * 4;
    out[o] = src.data[s]!; out[o + 1] = src.data[s + 1]!;
    out[o + 2] = src.data[s + 2]!; out[o + 3] = 255;
  }
  return { w, h, data: out };
}

/** Blend the brand ink over the picture: dense round the lockup's safe
 * box, falling away smoothly to a light veil at the edges. */
export function scrim(im: Image, ink: string, c: Cover): Image {
  const [r, g, b] = hexToRgb(ink), d = new Uint8Array(im.data);
  const x0 = c.sx ?? (c.w - c.safeW) / 2, y0 = c.sy ?? (c.h - c.safeH) / 2;
  const reach = 0.22 * im.w;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const dx = Math.max(x0 - x, 0, x - (x0 + c.safeW));
    const dy = Math.max(y0 - y, 0, y - (y0 + c.safeH));
    const t = Math.min(1, Math.hypot(dx, dy) / reach);
    const e = t * t * (3 - 2 * t);                 // smoothstep
    const a = SCRIM.inside + (SCRIM.outside - SCRIM.inside) * e;
    const o = (y * im.w + x) * 4;
    d[o] = Math.round(d[o]! * (1 - a) + r * a);
    d[o + 1] = Math.round(d[o + 1]! * (1 - a) + g * a);
    d[o + 2] = Math.round(d[o + 2]! * (1 - a) + b * a);
  }
  return { w: im.w, h: im.h, data: d };
}

/** Share of pixels in the lockup's box with under 3:1 to `ink`. */
export function weakShare(bg: Image, c: Cover, ink: string,
  box: { x0: number; y0: number; x1: number; y1: number }): number {
  let weak = 0, n = 0;
  for (let y = Math.max(0, Math.floor(box.y0)); y < Math.min(bg.h, box.y1);
    y++) {
    for (let x = Math.max(0, Math.floor(box.x0)); x < Math.min(bg.w, box.x1);
      x++) {
      const o = (y * bg.w + x) * 4;
      const hex = rgbToHex([bg.data[o]!, bg.data[o + 1]!, bg.data[o + 2]!]);
      if (contrast(hex, ink) < 3) weak++;
      n++;
    }
  }
  return n === 0 ? 1 : weak / n;
}

function over(bg: Image, top: Image): Image {
  const d = new Uint8Array(bg.data);
  for (let i = 0; i < bg.w * bg.h; i++) {
    const a = top.data[i * 4 + 3]! / 255;
    if (a === 0) continue;
    for (let c = 0; c < 3; c++) {
      d[i * 4 + c] = Math.round(d[i * 4 + c]! * (1 - a) +
        top.data[i * 4 + c]! * a);
    }
  }
  return { w: bg.w, h: bg.h, data: d };
}

export function coverPhotoFiles(id: Identity, photo: Image): Made[] {
  const out: Made[] = [];
  const inkHex = groundHex(id, "reversed"), paper = groundHex(id, "colour");
  for (const c of COVERS) {
    const { layers, box } = coverLayers(id, c, "reversed");
    const bg = scrim(coverFit(photo, c.w, c.h), inkHex, c);
    const logo = render(layers, c.w, c.h, c.w, c.h);
    const im = over(bg, logo);
    const jpg = encodeJpg(im, 90), path = `social/${id.slug}-${c.platform}-` +
      `${c.w}x${c.h}-photo.jpg`;
    const stray = inkOutside(render(layers, c.w, c.h, c.w, c.h, inkHex),
      inkHex, c);
    const weak = weakShare(bg, c, paper, box);
    const checks: Check[] = [
      { name: "cover-safe-box", ok: stray === 0, detail: [stray ?
        `${path}: ${stray} pixels outside the safe box` :
        `${path}: lockup inside the ${c.safeW} x ${c.safeH} safe box`] },
      { name: "cover-photo-contrast", ok: weak <= SLIVER, detail: [
        `${path}: ${(weak * 100).toFixed(2)}% of the ground under the ` +
        `lockup is under 3:1 (limit ${SLIVER * 100}%)`] }];
    out.push({ path, bytes: jpg, checks });
  }
  return out;
}

