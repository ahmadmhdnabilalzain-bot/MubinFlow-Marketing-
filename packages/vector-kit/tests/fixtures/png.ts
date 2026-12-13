import { loadImage, createCanvas } from "@napi-rs/canvas";

export async function decodePng(png: Buffer):
  Promise<{ data: Uint8ClampedArray; width: number; height: number }> {
  const img = await loadImage(png);
  const c = createCanvas(img.width, img.height), ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, img.width, img.height);
  return { data: d.data, width: d.width, height: d.height };
}
