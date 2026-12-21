// Small things a caller does with a stored file without holding it
// whole: ask whether it is there, and take its SHA-256.
import { createHash } from "node:crypto";
import type { MarketingFiles } from "./files";

/** Whether the file is there for this client; the file is opened and
 * left unread. */
export async function marketingFileThere(files: MarketingFiles,
  client: string, ref: string): Promise<boolean> {
  const r = await files.readStream(client, ref);
  if (!r.ok) return false;
  await r.stream[Symbol.asyncIterator]().return?.();
  return true;
}

/** The size of a stored file in bytes, from opening it and reading none
 * of it; null if it cannot be opened. */
export async function marketingFileSize(files: MarketingFiles,
  client: string, ref: string): Promise<number | null> {
  const r = await files.readStream(client, ref);
  if (!r.ok) return null;
  await r.stream[Symbol.asyncIterator]().return?.();
  return r.size;
}

/** The SHA-256 (64 hex digits) of a stored file, read in pieces; null
 * if it cannot be read. */
export async function marketingFileSha256(files: MarketingFiles,
  client: string, ref: string): Promise<string | null> {
  const r = await files.readStream(client, ref);
  if (!r.ok) return null;
  const h = createHash("sha256");
  try { for await (const piece of r.stream) h.update(piece); } catch {
    return null;
  }
  return h.digest("hex");
}
