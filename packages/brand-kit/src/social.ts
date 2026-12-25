// Profile pictures of the logo, each square and round. Sizes
// come from the platform-specs pack
// (organic/*.md); a platform it gives no size for is not listed.
// Every avatar is the mark on a ground, art inside a circle, because
// profile pictures are cropped to a circle.
import { type Check, palettePng } from "./checks";
import { hexToRgb } from "./colour";
import { markInCircle } from "./art";
import { masterFor } from "./masters";
import type { Made } from "./kit-files";
import { type Image, encodePng, render } from "./raster";
import { groundHex } from "./svg";
import type { Identity, Variant } from "./types";

export type Avatar = { platform: string; px: number; note: string };

export const AVATARS: Avatar[] = [
  { platform: "facebook", px: 320, note: "upload 320 x 320, circle crop" },
  { platform: "linkedin", px: 400, note: "logo 400 x 400 recommended" },
  { platform: "x", px: 400, note: "400 x 400 advised" },
  { platform: "google-business", px: 720, note: "720 x 720 advised" },
  { platform: "youtube", px: 196, note: "renders at 98; supplied at 2x" },
  { platform: "instagram", px: 1080, note: "size not in the pack: " +
    "1080 with the subject in the central 60 percent, check the crop" },
];
const SIDES: Variant[] = ["colour", "reversed"];
const REL = 0.3;                      // art radius, share of the side

/** The same picture with everything outside the circle clear. */
export function rounded(im: Image): Image {
  const data = Uint8Array.from(im.data), c = (im.w - 1) / 2;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const out = Math.hypot(x - c, y - c) - im.w / 2;
    const a = (y * im.w + x) * 4 + 3;
    if (out > -1) data[a] = Math.round(data[a]! * Math.max(0, -out));
  }
  return { ...im, data };
}

/** Pixels unlike the ground that lie outside the art circle. */
export function strayInk(im: Image, ground: string, radius: number): number {
  const g = hexToRgb(ground), c = (im.w - 1) / 2;
  let n = 0;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const o = (y * im.w + x) * 4;
    const d = Math.abs(im.data[o]! - g[0]) + Math.abs(im.data[o + 1]! -
      g[1]) + Math.abs(im.data[o + 2]! - g[2]);
    if (d > 12 && Math.hypot(x - c, y - c) > radius) n++;
  }
  return n;
}

function avatarCheck(path: string, im: Image, ground: string,
  px: number): Check {
  const out = strayInk(im, ground, px * (REL + 0.02));
  return { name: "avatar-circle", ok: out === 0,
    detail: out ? [`${path}: ${out} pixels outside the circle crop`] :
      [`${path}: ${px} px, artwork inside the circle`] };
}

export function socialFiles(id: Identity): Made[] {
  const out: Made[] = [];
  for (const a of AVATARS) for (const v of SIDES) {
    const ground = groundHex(id, v);
    const im = render(markInCircle(id, REL, a.px, v, a.px), a.px, a.px, a.px,
      a.px, ground);
    const png = encodePng(im);
    const path = `social/${id.slug}-${a.platform}-${a.px}-` +
      `${v === "colour" ? "light" : "dark"}.png`;
    out.push({ path, bytes: png, master: masterFor(id, a.px), checks: [
      palettePng(id, path, png, { w: a.px, h: a.px, ground: true }),
      avatarCheck(path, im, ground, a.px)] });
    const disc = path.replace(".png", "-round.png");
    out.push({ path: disc, bytes: encodePng(rounded(im)),
      master: masterFor(id, a.px), checks: [] });
  }
  return out;
}
