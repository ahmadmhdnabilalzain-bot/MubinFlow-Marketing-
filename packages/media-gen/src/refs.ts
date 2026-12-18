// Reference pictures: read from Files only when the sheet lists them,
// and sent inline as base64. The file's name, which holds the client,
// is never sent; only its mime type and bytes.
import {
  marketingOk, marketingRefuse, type MarketingFiles,
} from "@payroll/marketing/marketing";
import type { Sheet } from "./sheet";

const MIME: Record<string, string> = { jpg: "image/jpeg",
  jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
const MAX_BYTES = 14 * 1024 * 1024;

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
      "a reference picture is jpg, png or webp");
    if (ref.role === "mask" && mime !== "image/png") return marketingRefuse(
      "invalid-input" as const, "a mask is a png: it needs an alpha "
      + "channel, which a jpeg does not have");
    const got = await files.read(client, ref.file);
    if (!got.ok) return marketingRefuse(got.code === "client-mismatch"
      ? "client-mismatch" as const : "not-found" as const, got.message);
    total += got.bytes.length;
    if (total > MAX_BYTES) return marketingRefuse("invalid-input" as const,
      "the reference pictures together pass 14 MB, the inline limit");
    out.push({ mime, data: Buffer.from(got.bytes).toString("base64"),
      ...(ref.role === "mask" || ref.role === "first-frame"
        || ref.role === "last-frame" ? { role: ref.role } : {}) });
  }
  return marketingOk({ references: out });
}
