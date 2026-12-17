// Cover and header banners for social profiles: the horizontal lockup
// on a ground, kept inside the area every crop keeps (the safe
// box), light and dark. Sizes are those the platforms publish; the
// platform-specs pack is the place to confirm them before a client
// upload. Not drawn: any scene, photo or strapline.
import { palettePng } from "./checks";
import { hexToRgb } from "./colour";
import { bbox, place, union } from "./geometry";
import type { Made } from "./kit-files";
import { layout } from "./lockups";
import { type Image, encodePng, render } from "./raster";
import { groundHex, variantHex } from "./svg";
import type { Identity, Variant } from "./types";

/** `corner`: the box starts at (sx, sy) so a speaker keeps the middle. */
export type Cover = { platform: string; w: number; h: number;
  safeW: number; safeH: number; sx?: number; sy?: number };

const x0Of = (c: Cover) => c.sx ?? (c.w - c.safeW) / 2;
const y0Of = (c: Cover) => c.sy ?? (c.h - c.safeH) / 2;

export const COVERS: Cover[] = [
  { platform: "facebook-cover", w: 820, h: 312, safeW: 560, safeH: 200 },
  { platform: "linkedin-cover", w: 1584, h: 396, safeW: 1000, safeH: 250 },
  { platform: "x-header", w: 1500, h: 500, safeW: 1000, safeH: 300 },
  { platform: "youtube-banner", w: 2560, h: 1440, safeW: 1546,
    safeH: 423 },
  { platform: "video-background", w: 1920, h: 1080, safeW: 520,
    safeH: 160, sx: 96, sy: 80 },
];
const SIDES: Variant[] = ["colour", "reversed"];
const FILL = 0.7;                       // share of the safe box used

/** Ink pixels unlike the ground that lie outside the safe box. */
export function inkOutside(im: Image, ground: string, c: Cover): number {
  const g = hexToRgb(ground);
  const x0 = x0Of(c), y0 = y0Of(c);
  let n = 0;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    if (x >= x0 && x < x0 + c.safeW && y >= y0 && y < y0 + c.safeH) continue;
    const o = (y * im.w + x) * 4;
    const d = Math.abs(im.data[o]! - g[0]) + Math.abs(im.data[o + 1]! -
      g[1]) + Math.abs(im.data[o + 2]! - g[2]);
    if (d > 12) n++;
  }
  return n;
}

export function coverFiles(id: Identity): Made[] {
  const lk = layout(id, "horizontal");
  const box = union(lk.items.map((i) => bbox(i.cmds)));
  const out: Made[] = [];
  for (const c of COVERS) for (const v of SIDES) {
    const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
    const k = Math.min(FILL * c.safeW / bw, FILL * c.safeH / bh);
    const tx = x0Of(c) + c.safeW / 2 - ((box.x0 + box.x1) / 2) * k;
    const ty = y0Of(c) + c.safeH / 2 - ((box.y0 + box.y1) / 2) * k;
    const layers = lk.items.map((i) => ({ cmds: place(i.cmds, k, tx, ty),
      hex: variantHex(id, i.colour, v) }));
    const ground = groundHex(id, v);
    const im = render(layers, c.w, c.h, c.w, c.h, ground);
    const png = encodePng(im);
    const path = `social/${id.slug}-${c.platform}-${c.w}x${c.h}-` +
      `${v === "colour" ? "light" : "dark"}.png`;
    const stray = inkOutside(im, ground, c);
    out.push({ path, bytes: png, checks: [
      palettePng(id, path, png, { w: c.w, h: c.h, ground: true }),
      { name: "cover-safe-box", ok: stray === 0, detail: stray ?
        [`${path}: ${stray} pixels outside the safe box`] :
        [`${path}: lockup inside the ${c.safeW} x ${c.safeH} safe box`] }] });
  }
  return out;
}
