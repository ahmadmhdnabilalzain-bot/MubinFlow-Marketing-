// Reference pictures: read from Files only when the sheet lists them,
// and sent inline as base64. The file's name, which holds the client,
// is never sent; only its mime type and bytes.
import {
  marketingOk, marketingRefuse, type MarketingFiles,
} from "@payroll/marketing/marketing";
import { UPLOAD_CAPS } from "./fal-upload";
import type { Sheet } from "./sheet";

const MIME: Record<string, string> = { jpg: "image/jpeg",
  jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  wav: "audio/wav", mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg",
  mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" };
const MAX_BYTES = UPLOAD_CAPS.total;
const KIND = (mime: string) => mime.split("/")[0] as "image" | "audio"
  | "video";

/** Reads the sheet's reference pictures. */
export async function readReferences(files: MarketingFiles, client: string,
  sheet: Sheet) {
  const out: { mime: string; data: string; role?: string }[] = [];
  const masks = (sheet.references ?? []).filter((x) => x.role === "mask");
  if (masks.length > 1) return marketingRefuse("invalid-input" as const,
    "a sheet lists one mask at most");
  let total = 0;
  for (const ref of sheet.references ?? []) {
    const mime = MIME[ref.file.split(".").pop() ?? ""];
    if (!mime) return marketingRefuse("invalid-input" as const,
      "a reference file is jpg, png, webp, wav, mp3, m4a, ogg, mp4, mov "
      + "or webm");
    if (ref.role === "mask" && mime !== "image/png") return marketingRefuse(
      "invalid-input" as const, "a mask is a png: it needs an alpha "
      + "channel, which a jpeg does not have");
    const got = await files.read(client, ref.file);
    if (!got.ok) return marketingRefuse(got.code === "client-mismatch"
      ? "client-mismatch" as const : "not-found" as const, got.message);
    total += got.bytes.length;
    if (got.bytes.length > UPLOAD_CAPS[KIND(mime)]) return marketingRefuse(
      "invalid-input" as const, `a reference ${KIND(mime)} is at most ${
        UPLOAD_CAPS[KIND(mime)] / 1e6} MB`);
    if (total > MAX_BYTES) return marketingRefuse("invalid-input" as const,
      `the reference files together pass ${MAX_BYTES / 1e6} MB`);
    out.push({ mime, data: Buffer.from(got.bytes).toString("base64"),
      ...(ref.role === "mask" || ref.role === "first-frame"
        || ref.role === "last-frame" ? { role: ref.role } : {}) });
  }
  return marketingOk({ references: out });
}
