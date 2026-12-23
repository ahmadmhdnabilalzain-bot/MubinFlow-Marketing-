// Small things a caller does with a stored file without holding it
// whole: ask whether it is there, and take its SHA-256.
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { open } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { MarketingFiles } from "./files";

/** Ends a stream that is not wanted, so that what it holds open is let
 * go: one piece is asked for first, as an unstarted stream ignores a
 * request to stop. */
export async function marketingCloseStream(s: AsyncIterable<Uint8Array>) {
  const it = s[Symbol.asyncIterator]();
  await it.next().catch(() => undefined);
  await it.return?.().catch(() => undefined);
}

/** Whether the file is there for this client; the file is opened and
 * closed again. */
export async function marketingFileThere(files: MarketingFiles,
  client: string, ref: string): Promise<boolean> {
  const r = await files.readStream(client, ref);
  if (!r.ok) return false;
  await marketingCloseStream(r.stream);
  return true;
}

/** The size of a stored file in bytes, from opening it and keeping none
 * of it; null if it cannot be opened. */
export async function marketingFileSize(files: MarketingFiles,
  client: string, ref: string): Promise<number | null> {
  const r = await files.readStream(client, ref);
  if (!r.ok) return null;
  await marketingCloseStream(r.stream);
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

/** A stored file made a local file in a private work folder, for a
 * program that reads a path (a checker, an uploader); `done` removes
 * the folder. A store with no `readToFile` is read whole instead (a
 * small file only). */
export async function marketingLocalFile(
  files: Pick<MarketingFiles, "read"> & Partial<Pick<MarketingFiles,
  "readToFile">>, client: string, ref: string, root?: string):
  Promise<{ ok: true; path: string; size: number; done: () => void }
  | { ok: false; message: string }> {
  const dir = mkdtempSync(join(root ?? tmpdir(), "local-"));
  const path = join(dir, `file.${ref.split(".").pop() ?? "bin"}`);
  const done = () => rmSync(dir, { recursive: true, force: true });
  try {
    const got = files.readToFile
      ? await files.readToFile(client, ref, path)
      : await files.read(client, ref).then((r) => {
        if (r.ok) writeFileSync(path, r.bytes);
        return r.ok ? { ok: true as const, size: r.bytes.length } : r;
      });
    if (!got.ok) { done(); return { ok: false, message: got.message }; }
    return { ok: true, path, size: got.size, done };
  } catch {
    done();
    return { ok: false, message: "the file could not be read" };
  }
}

/** Bytes `start` up to `end` of a file, read from disk: one chunk of a
 * film, never the whole. */
export async function marketingReadRange(path: string, start: number,
  end: number): Promise<Uint8Array> {
  const fh = await open(path, "r");
  try {
    const out = Buffer.alloc(end - start);
    const { bytesRead } = await fh.read(out, 0, out.length, start);
    return out.subarray(0, bytesRead);
  } finally { await fh.close(); }
}
