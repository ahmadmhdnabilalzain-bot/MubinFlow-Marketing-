// PNG renders. The renderer sits behind one function so another engine
// (for example resvg, which is MPL-2.0) can replace it later.
import { createCanvas, loadImage } from "@napi-rs/canvas";

export type Raster = {
  png: Buffer; rgba: Uint8ClampedArray; width: number; height: number;
};

export function sizeSvg(svg: string): { w: number; h: number } {
  const m = /viewBox="[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/
    .exec(svg);
  if (!m) throw new Error("svg has no viewBox");
  return { w: Number(m[1]), h: Number(m[2]) };
}

/** Render an SVG to a PNG whose height is `heightPx` (width follows). */
export async function renderPng(svg: string, heightPx: number,
  background?: string): Promise<Raster> {
  const { w, h } = sizeSvg(svg);
  const width = Math.max(1, Math.round((w / h) * heightPx));
  return draw(svg, width, heightPx, background);
}

/** Render an SVG to a PNG whose width is `widthPx` (height follows). */
export async function renderPngWidth(svg: string, widthPx: number,
  background?: string): Promise<Raster> {
  const { w, h } = sizeSvg(svg);
  const height = Math.max(1, Math.round((h / w) * widthPx));
  return draw(svg, widthPx, height, background);
}

async function draw(svg: string, width: number, heightPx: number,
  background?: string): Promise<Raster> {
  const sized = svg.replace("<svg ",
    `<svg width="${width}" height="${heightPx}" `);
  const img = await loadImage(Buffer.from(sized));
  const canvas = createCanvas(width, heightPx);
  const ctx = canvas.getContext("2d");
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, heightPx);
  }
  ctx.drawImage(img, 0, 0, width, heightPx);
  const data = ctx.getImageData(0, 0, width, heightPx).data;
  return { png: canvas.toBuffer("image/png"), rgba: data,
    width, height: heightPx };
}
