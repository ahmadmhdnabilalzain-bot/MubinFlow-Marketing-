// The pictures an interaction holds, all of them, in the order Google
// returns them (layer 0 first for a layer split; the svg, then its png
// preview, for a layered svg).
import type { Content, Interaction } from "./google-common";

/** One picture of an answer, with its mime type. */
export type Nb3Image = { bytes: Uint8Array; mime: string;
  extension: string };

const EXT: Record<string, string> = { "image/png": "png",
  "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };

const toImage = (c: Content): Nb3Image => {
  const mime = c.mime_type ?? "image/png";
  return { bytes: new Uint8Array(Buffer.from(c.data!, "base64")), mime,
    extension: EXT[mime] ?? (mime.split("/")[1] ?? "bin")
      .replace(/[^a-z0-9].*$/, "") };
};

/** Every image block of every model step, in order; the answer's own
 * `output_image` only when the steps hold none. */
export function nb3Images(j: Interaction): Nb3Image[] {
  const found: Content[] = [];
  for (const s of j.steps ?? []) {
    if (s.type !== "model_output") continue;
    for (const x of s.content ?? []) {
      if (x.type === "image" && x.data) found.push(x);
    }
  }
  if (found.length === 0 && j.output_image?.data) found.push(j.output_image);
  return found.map(toImage);
}
