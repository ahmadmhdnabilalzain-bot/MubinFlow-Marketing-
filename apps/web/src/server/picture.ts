// A stored picture in the size and format a screen needs (AVIF, then
// WebP, else as stored), and the tiny blurred stand-in shown before it.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { WIDTHS } from "../lib/viewer";

export type Served = { bytes: Uint8Array; type: string };

async function drawn(bytes: Uint8Array, width: number) {
  const img = await loadImage(Buffer.from(bytes));
  const w = Math.min(width, img.width);
  const h = Math.max(1, Math.round(img.height * (w / img.width)));
  const canvas = createCanvas(w, h);
  canvas.getContext("2d").drawImage(img, 0, 0, w, h);
  return canvas;
}

// only the listed widths are served: no other size can be asked for
/** `bytes` at `asked` px wide in the best format `accept` names, or
 * null when no smaller or newer form is to be served. */
export async function variantOf(bytes: Uint8Array, accept: string,
  asked: string | null): Promise<Served | null> {
  const width = WIDTHS.find((w) => String(w) === asked);
  if (!width) return null;
  const format = accept.includes("image/avif") ? "avif"
    : accept.includes("image/webp") ? "webp" : null;
  if (!format) return null;
  const canvas = await drawn(bytes, width);
  const out = format === "avif" ? await canvas.encode("avif",
    { quality: 70, speed: 8 }) : await canvas.encode("webp", 82);
  return { bytes: new Uint8Array(out), type: `image/${format}` };
}

/** A data address of the picture 16 px wide, in its own colours. */
export async function blurOf(bytes: Uint8Array): Promise<string> {
  const out = await (await drawn(bytes, 16)).encode("webp", 50);
  return `data:image/webp;base64,${out.toString("base64")}`;
}
