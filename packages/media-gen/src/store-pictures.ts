// Puts every picture of one answer through Files, in order. One
// failure fails the whole call and names the layer: never a partial
// success.
import type { MarketingFiles } from "@payroll/marketing/marketing";
import type { Made, MadeImage } from "./types";

/** One stored picture: its ref and mime type. */
export type StoredPicture = { ref: string; mime: string };

const MIME: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml" };

/** The pictures of an answer: the list, or the one `bytes` holds. */
function picturesOf(made: Made): MadeImage[] {
  return made.images && made.images.length > 1 ? made.images
    : [{ bytes: made.bytes, extension: made.extension,
      mime: MIME[made.extension] ?? "application/octet-stream" }];
}

/** Stores each picture; `failed` names the layer (from 0) that did
 * not store. */
export async function storePictures(files: MarketingFiles,
  client: string, made: Made):
Promise<{ ok: true; pictures: StoredPicture[] }
  | { ok: false; failed: number }> {
  const pictures: StoredPicture[] = [];
  const all = picturesOf(made);
  for (const [i, x] of all.entries()) {
    const put = await files.put(client, { purpose: "media",
      bytes: x.bytes, extension: x.extension });
    if (!put.ok) return { ok: false, failed: i };
    pictures.push({ ref: put.ref, mime: x.mime });
  }
  return { ok: true, pictures };
}
