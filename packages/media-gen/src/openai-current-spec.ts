// What GPT Image 2.6 takes today, as one checked input. Written from
// https://developers.openai.com/api/reference/resources/images/
// methods/generate, /methods/edit and /api/docs/guides/
// image-generation, read on 2026-12-11. The pages add to what
// `openai-image.ts` sends: quality up to xhigh and max, `complexity`,
// `background`, `moderation`, `n` to 10, webp output with
// `output_compression`, animated GIF (`frame_count`,
// `frame_duration_ms`), SVG (`svg.model`, `svg.reasoning`), a
// `markup` overlay for an edit, and `safety_identifier`. They do not
// say: the GIF size limits, what a GIF or an SVG costs, or output
// tokens per size and quality. Those are "not found" and refused.
import { z } from "zod";
import { editRefusal, pngInfo, type Pic } from "./openai-edit";

export const CURRENT_MODELS = ["gpt-image-2.6-sunburst",
  "gpt-image-2.6-flare", "gpt-image-2.5-sunburst",
  "gpt-image-2.5-flare"] as const;
export const URL_MAX = 20_971_520;

const pic = z.strictObject({ mime: z.enum(["image/png", "image/jpeg",
  "image/webp"]), data: z.string().min(1) });
const dims = /^(auto|[1-9]\d*x[1-9]\d*)$/;

/** The input of one call; every field is checked again in `rules`. */
export const CurrentInput = z.strictObject({
  model: z.enum(CURRENT_MODELS),
  prompt: z.string().min(1).max(32_000),
  size: z.string().regex(dims).default("auto"),
  quality: z.enum(["low", "medium", "high", "xhigh", "max", "auto"])
    .optional(),
  background: z.enum(["transparent", "opaque", "auto"]).optional(),
  complexity: z.enum(["low", "medium", "high"]).optional(),
  moderation: z.enum(["low", "auto"]).optional(),
  n: z.number().int().min(1).max(10).default(1),
  outputFormat: z.enum(["png", "jpeg", "webp", "gif", "svg"])
    .default("png"),
  outputCompression: z.number().int().min(0).max(100).optional(),
  frameCount: z.number().int().min(2).max(16).optional(),
  frameDurationMs: z.number().int().min(20).max(2000).optional(),
  safetyIdentifier: z.string().min(1).max(128).optional(),
  svg: z.strictObject({ model: z.string().min(1).optional(),
    effort: z.enum(["none", "minimal", "low", "medium", "high", "xhigh",
      "max"]).optional() }).optional(),
  pictures: z.array(pic).max(16).default([]),
  markup: pic.optional(),
  mask: pic.optional(),
  /** The client's brief asks for 4K in writing. */
  fourK: z.boolean().default(false),
});
export type CurrentInput = z.infer<typeof CurrentInput>;

const tooLong = (p: Pic) => p.data.length + p.mime.length + 13 > URL_MAX;

/** Why a size cannot be asked, or nothing. */
export function sizeRefusal(i: CurrentInput): string | undefined {
  if (i.size === "auto") return undefined;
  const [w, h] = i.size.split("x").map(Number) as [number, number];
  if (w % 16 || h % 16) return "both edges of a size are multiples of 16";
  if (i.outputFormat === "gif") return undefined;
  if (w / h > 3 || h / w > 3) return "the ratio is 1:3 to 3:1";
  if (Math.max(w, h) > 3840) return "an edge is up to 3840";
  if (w * h < 655_360 || w * h > 8_294_400) return "the pixels are "
    + "655,360 to 8,294,400";
  if (i.model.includes("2.5") && w * h > 2560 * 1440) return "above "
    + "2560x1440 openai calls it experimental for 2.5";
  if (Math.min(w, h) >= 2160 && !i.fourK) return "4K is made only when "
    + "the client's brief asks for it in writing";
  return undefined;
}

function formatRules(i: CurrentInput): string | undefined {
  const f = i.outputFormat;
  if (i.background === "transparent" && f !== "png" && f !== "webp")
    return "a transparent background is png or webp";
  if (i.outputCompression !== undefined && f !== "jpeg" && f !== "webp")
    return "output compression is for jpeg and webp only";
  if ((i.frameCount ?? i.frameDurationMs) !== undefined && f !== "gif")
    return "frame count and delay are for gif output only";
  if (f === "gif" && i.mask) return "a gif takes no mask";
  if (f === "svg" && i.n !== 1) return "svg output takes n of 1";
  if (f === "svg" && i.pictures.length === 0 && i.markup)
    return "markup needs a picture";
  if (i.svg && f !== "svg") return "svg settings are for svg output";
  return undefined;
}

function editRules(i: CurrentInput): string | undefined {
  const edit = i.pictures.length > 0;
  if (!edit && (i.mask || i.markup)) return "a mask or a markup "
    + "overlay needs a picture to edit";
  if (i.mask && i.markup) return "markup cannot be joined with a mask";
  if ([...i.pictures, i.mask, i.markup].some((p) => p && tooLong(p)))
    return "a picture, mask or markup is under 20,971,520 characters "
      + "as a data URL";
  if (i.markup) {
    if (i.markup.mime !== "image/png") return "markup is a transparent "
      + "png";
    const m = pngInfo(Buffer.from(i.markup.data, "base64"));
    const a = pngInfo(Buffer.from(i.pictures[0]!.data, "base64"));
    if (m && !m.alpha) return "the markup has no transparent pixels";
    if (m && a && (m.w !== a.w || m.h !== a.h)) return "the markup is "
      + "the first picture's size";
  }
  return undefined;
}

/** The first reason this input cannot go, in plain words, or nothing.
 * Nothing is sent when one is given. */
export function currentRefusal(i: CurrentInput): string | undefined {
  const s = sizeRefusal(i);
  if (s) return `openai offers no such size: ${s}`;
  const w = formatRules(i) ?? editRules(i);
  if (w) return w;
  if (i.mask) {
    const m = editRefusal(i.pictures, i.mask as Pic);
    if (m) return m.message;
  } else if (i.pictures.length > 0) {
    const m = editRefusal(i.pictures);
    if (m) return m.message;
  }
  return undefined;
}
