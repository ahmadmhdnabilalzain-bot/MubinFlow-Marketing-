// A contact sheet: every lockup, on its ground, at full size or at the
// smallest stated size, as one PNG to look at.
import { place } from "./geometry";
import { type Lockup, layout, lockupNames } from "./lockups";
import { type Image, encodePng, render } from "./raster";
import { groundHex, layers } from "./svg";
import type { Identity, LockupName, Variant } from "./types";

type Cell = { lk: Lockup; v: Variant; w: number };

function blit(dst: Image, src: Image, x0: number, y0: number): void {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const d = ((y0 + y) * dst.w + x0 + x) * 4, s = (y * src.w + x) * 4;
    const a = src.data[s + 3]! / 255;
    for (let c = 0; c < 3; c++) {
      dst.data[d + c] = Math.round(src.data[s + c]! * a +
        dst.data[d + c]! * (1 - a));
    }
  }
}

export function contactSheet(id: Identity, mode: "full" | "smallest",
  only?: LockupName[]): Buffer {
  const names = only ?? lockupNames(id);
  const cells: Cell[] = [];
  const cw = mode === "full" ? 420 : 160, ch = mode === "full" ? 200 : 130;
  for (const v of ["colour", "reversed"] as const) {
    for (const n of names) {
      const lk = layout(id, n);
      const c = lk.content, cwid = c.x1 - c.x0, chei = c.y1 - c.y0;
      const px = n === "mark" ? id.minSize.iconPx : id.minSize.screenPx;
      const k = mode === "full"
        ? Math.min((cw - 40) / cwid, (ch - 40) / chei) : px / cwid;
      cells.push({ lk, v, w: Math.max(1, Math.round(k * lk.width)) });
    }
  }
  const cols = names.length, rows = 2;
  const sheet: Image = { w: cols * cw, h: rows * ch + 24,
    data: new Uint8Array(cols * cw * (rows * ch + 24) * 4).fill(255) };
  cells.forEach((c, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const gx = col * cw, gy = row * ch + 24;
    const bg = render([], 1, 1, cw, ch, groundHex(id, c.v));
    blit(sheet, bg, gx, gy);
    const h = Math.max(1, Math.round(c.w * c.lk.height / c.lk.width));
    const im = render(layers(id, c.lk, c.v), c.lk.width, c.lk.height, c.w,
      h);
    blit(sheet, im, gx + Math.floor((cw - c.w) / 2),
      gy + Math.floor((ch - h) / 2));
  });
  return encodePng(sheet);
}
