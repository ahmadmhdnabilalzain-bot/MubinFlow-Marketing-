// Favicon and app icon sets from the mark alone.
import { bbox, place, union } from "./geometry";
import { layout } from "./lockups";
import { pickMaster } from "./masters";
import { type Image, encodePng, render } from "./raster";
import { groundHex, variantHex } from "./svg";
import type { Identity } from "./types";

// The mark on the paper colour, centred, with `inset` of the side as
// margin (a maskable icon keeps its art inside the central 80%).
export function iconImage(full: Identity, px: number, inset: number): Image {
  const id = pickMaster(full, px).identity;
  const lk = layout(id, "mark");
  const box = union(lk.items.map((i) => bbox(i.cmds)));
  const side = Math.max(box.x1 - box.x0, box.y1 - box.y0);
  const k = (px * (1 - 2 * inset)) / side / px;
  const dx = (1 - (box.x1 - box.x0) * k) / 2 - box.x0 * k;
  const dy = (1 - (box.y1 - box.y0) * k) / 2 - box.y0 * k;
  const layers = lk.items.map((i) => ({
    cmds: place(i.cmds, k, dx, dy), hex: variantHex(full, i.colour,
      "colour") }));
  return render(layers, 1, 1, px, px, groundHex(full, "colour"));
}

export const ICON_SIZES: { name: string; px: number; inset: number }[] = [
  { name: "favicon-16.png", px: 16, inset: 0.04 },
  { name: "favicon-32.png", px: 32, inset: 0.06 },
  { name: "favicon-48.png", px: 48, inset: 0.06 },
  { name: "apple-touch-icon-180.png", px: 180, inset: 0.12 },
  { name: "icon-192.png", px: 192, inset: 0.1 },
  { name: "icon-512.png", px: 512, inset: 0.1 },
  { name: "icon-maskable-512.png", px: 512, inset: 0.2 },
];

// An .ico file holding PNG images.
export function ico(images: Image[]): Buffer {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  const pngs = images.map(encodePng);
  let off = head.length;
  images.forEach((im, i) => {
    const o = 6 + i * 16;
    head[o] = im.w % 256; head[o + 1] = im.h % 256;
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(pngs[i]!.length, o + 8);
    head.writeUInt32LE(off, o + 12);
    off += pngs[i]!.length;
  });
  return Buffer.concat([head, ...pngs]);
}

