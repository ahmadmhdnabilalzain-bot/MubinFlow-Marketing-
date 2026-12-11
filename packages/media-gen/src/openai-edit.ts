// The body of an OpenAI image edit, with its checks. Written from
// https://developers.openai.com/api/reference/resources/images/
// methods/edit and /api/docs/guides/image-generation (the mask rules),
// read on 2026-12-10. The pages say: POST /v1/images/edits takes JSON
// with `images` (1 to 16, each {image_url} a data URL or {file_id}),
// `prompt` (up to 32,000 characters), `model`, `n`, `size`, `quality`,
// `output_format`, and an optional `mask` ({image_url}); the answer is
// as for a generation (data[0].b64_json, usage). A mask and its image
// must be the same format and size (under 50 MB) and the mask must
// have an alpha channel. `input_fidelity` is for gpt-image-1.5 and
// -1-mini; for the gpt-image-2 family (2.5 and 2.6 here) it is
// omitted, so it is not sent. The pages do not say how many input
// tokens a picture costs, so the host sets a ceiling for an estimate.
import { refuse } from "./answer";
import type { Failure } from "./types";

export type Pic = { mime: string; data: string; role?: string };
export const EDIT_URL = "https://api.openai.com/v1/images/edits";
const MAX_IMAGES = 16;
const MAX_BYTES = 50 * 1024 * 1024;

const bytesOf = (p: Pic) => Buffer.from(p.data, "base64");

/** Width, height and alpha of a PNG, if its header can be read. */
export function pngInfo(b: Uint8Array):
{ w: number; h: number; alpha: boolean } | undefined {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (b.length < 26 || sig.some((v, i) => b[i] !== v)) return undefined;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { w: dv.getUint32(16), h: dv.getUint32(20),
    alpha: b[25] === 4 || b[25] === 6 };
}

/** Width and height of a JPEG, from its first frame header. */
export function jpegSize(b: Uint8Array): { w: number; h: number }
| undefined {
  if (b[0] !== 0xff || b[1] !== 0xd8) return undefined;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1]!;
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return {
      h: (b[i + 5]! << 8) | b[i + 6]!, w: (b[i + 7]! << 8) | b[i + 8]! };
    i += 2 + ((b[i + 2]! << 8) | b[i + 3]!);
  }
  return undefined;
}

const sizeOf = (p: Pic) => {
  const b = bytesOf(p);
  return p.mime === "image/png" ? pngInfo(b) : jpegSize(b);
};

/** Why the pictures and mask cannot be sent, or nothing. */
export function editRefusal(pics: Pic[], mask?: Pic): Failure | undefined {
  if (pics.length === 0) return refuse("an edit needs a picture to keep "
    + "true; a mask alone is not one");
  if (pics.length > MAX_IMAGES) return refuse(
    `openai takes up to ${MAX_IMAGES} pictures in one edit`);
  if (pics.some((p) => bytesOf(p).length > MAX_BYTES)) return refuse(
    "a picture for an edit is under 50 MB");
  if (!mask) return undefined;
  if (mask.mime !== pics[0]!.mime) return refuse("the mask and the first "
    + "picture are the same format");
  if (mask.mime === "image/jpeg") return refuse("a mask has an alpha "
    + "channel, which a jpeg does not");
  const info = mask.mime === "image/png" ? pngInfo(bytesOf(mask))
    : undefined;
  if (mask.mime === "image/png" && info && !info.alpha) return refuse(
    "the mask has no alpha channel");
  const a = sizeOf(pics[0]!);
  if (info && a && (info.w !== a.w || info.h !== a.h)) return refuse(
    "the mask and the first picture are the same size");
  return undefined;
}

const url = (p: Pic) => ({ image_url: `data:${p.mime};base64,${p.data}` });

/** The JSON body of one edit. The mask goes with the first picture. */
export function editBody(o: { model: string; prompt: string;
  size: string; quality: string; format: string; pics: Pic[];
  mask?: Pic }): string {
  return JSON.stringify({ model: o.model, prompt: o.prompt, n: 1,
    size: o.size, quality: o.quality, output_format: o.format,
    images: o.pics.map(url), ...(o.mask ? { mask: url(o.mask) } : {}) });
}
