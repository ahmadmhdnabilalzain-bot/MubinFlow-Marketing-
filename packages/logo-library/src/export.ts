// The files a logo is given as: the svg (moving), the still svg, the
// mark alone, and a png of either. The png is drawn from the still.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { marketingLogoSvg } from "./catalogue";
import type { MarketingLogoExport } from "./schema";
import type { MarketingLogoOptions } from "./types";

/** The svg text of an export that is a vector. */
export function marketingLogoFile(id: string, kind: "svg" | "mark-svg" |
  "svg-still", o: MarketingLogoOptions = {}): string {
  return marketingLogoSvg(id, { ...o, part: kind === "mark-svg" ? "mark"
    : "lockup", animate: kind === "svg" ? o.animate !== false : false });
}

/** Any svg as a png `width` pixels wide (height follows). */
export async function marketingSvgToPng(svg: string, width: number):
  Promise<Buffer> {
  const img = await loadImage(Buffer.from(svg));
  const k = width / img.width;
  const cv = createCanvas(width, Math.max(1, Math.round(img.height * k)));
  const g = cv.getContext("2d");
  g.scale(k, k);
  g.drawImage(img, 0, 0);
  return cv.toBuffer("image/png");
}

/** A png of the still logo, `width` pixels wide (default 1024), on a
 * transparent ground unless one is given. */
export async function marketingLogoPng(id: string,
  o: MarketingLogoOptions & { width?: number } = {}): Promise<Buffer> {
  const width = o.width ?? 1024;
  if (!Number.isInteger(width) || width < 16 || width > 8192) {
    throw new Error(`${id}: png width ${width} is outside 16 to 8192`);
  }
  const svg = marketingLogoSvg(id, { ...o, animate: false, width });
  const img = await loadImage(Buffer.from(svg));
  const cv = createCanvas(img.width, img.height);
  cv.getContext("2d").drawImage(img, 0, 0);
  return cv.toBuffer("image/png");
}

/** Any export by its name. */
export async function marketingLogoExport(id: string,
  kind: MarketingLogoExport, o: MarketingLogoOptions = {}):
  Promise<string | Buffer> {
  if (kind === "png" || kind === "mark-png") {
    return marketingLogoPng(id, { ...o, part: kind === "png" ? "lockup"
      : "mark" });
  }
  return marketingLogoFile(id, kind, o);
}

export const MARKETING_COVER = { width: 692, height: 368,
  ground: "#f2f2f2", share: 0.62 };

/** The library's cover of a logo: the still lockup centred on a soft
 * grey panel, the way a page lists it. */
export async function marketingLogoCover(id: string,
  o: MarketingLogoOptions & { scale?: number } = {}): Promise<Buffer> {
  const { width, height, ground, share } = MARKETING_COVER;
  const scale = o.scale ?? 1;
  const svg = marketingLogoSvg(id, { ...o, animate: false,
    width: Math.round(width * share * scale) });
  const img = await loadImage(Buffer.from(svg));
  const cv = createCanvas(width * scale, height * scale);
  const g = cv.getContext("2d");
  g.fillStyle = ground;
  g.fillRect(0, 0, cv.width, cv.height);
  const maxH = cv.height * 0.7;
  const k = img.height > maxH ? maxH / img.height : 1;
  const w = img.width * k, h = img.height * k;
  g.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
  return cv.toBuffer("image/png");
}
