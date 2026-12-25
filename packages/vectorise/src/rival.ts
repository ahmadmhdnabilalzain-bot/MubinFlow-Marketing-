// A rival's logo arrives as a picture, in any colours, often the mark
// beside its name: its silhouette is read whole and part by part, so a
// symbol of ours that sits inside their lockup is still found.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { bounds, parts, PictureRefused, toPng, type Mask } from "./mask";

const SIDE = 64;
/** A part with less than this share of the ink is a letter or a dot. */
const PART_SHARE = 0.1;
/** This far from the ground's colour is ink (0 to 441). */
const APART = 60;

async function inkOf(png: Buffer): Promise<Mask> {
  const img = await loadImage(png);
  const w = img.width, h = img.height;
  const x = createCanvas(w, h).getContext("2d");
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, w, h);
  x.drawImage(img, 0, 0);
  const px = x.getImageData(0, 0, w, h).data;
  const edge: number[] = [];
  for (let i = 0; i < w; i++) edge.push(i, (h - 1) * w + i);
  for (let i = 0; i < h; i++) edge.push(i * w, i * w + w - 1);
  const ground = [0, 1, 2].map((k) => edge.map((i) => px[i * 4 + k]!)
    .sort((a, b) => a - b)[edge.length >> 1]!);
  const d = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    d[i] = Math.hypot(...ground.map((g, k) => px[i * 4 + k]! - g)) > APART
      ? 1 : 0;
  }
  return { w, h, d };
}

/** The ink's box set on a 64 pixel square, as silhouette() does. */
async function fitted(m: Mask): Promise<Mask> {
  const b = bounds(m), k = (SIDE - 2) / Math.max(b.w, b.h);
  const c = createCanvas(SIDE, SIDE), x = c.getContext("2d");
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, SIDE, SIDE);
  x.drawImage(await loadImage(toPng(m)), b.x0, b.y0, b.w, b.h,
    (SIDE - b.w * k) / 2, (SIDE - b.h * k) / 2, b.w * k, b.h * k);
  const px = x.getImageData(0, 0, SIDE, SIDE).data;
  const d = new Uint8Array(SIDE * SIDE);
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4]! < 128 ? 1 : 0;
  return { w: SIDE, h: SIDE, d };
}

export async function pictureShapes(png: Buffer): Promise<Mask[]> {
  const ink = await inkOf(png);
  const total = ink.d.reduce((n, v) => n + v, 0);
  if (total < ink.d.length * 0.005) {
    throw new PictureRefused(["no mark in the picture"]);
  }
  const big = parts(ink, 1)
    .filter((p) => p.pixels.length >= total * PART_SHARE)
    .map((p) => {
      const d = new Uint8Array(ink.d.length);
      for (const i of p.pixels) d[i] = 1;
      return { ...ink, d };
    });
  return Promise.all([ink, ...big].map(fitted));
}
