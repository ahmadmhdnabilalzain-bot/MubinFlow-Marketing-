// The client's own files for their ads, measured. A file's name is made
// from its contents, so one measure of a name holds for good; that the
// file is still there is asked every time.
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AdsFile } from "@payroll/contract";
import { measureFile } from "@payroll/marketing-delivery-profiles";
import type { ProdHost } from "./build";

type Files = Pick<ProdHost["ports"]["files"], "readToFile" | "readStream">;
const known = new Map<string, AdsFile>();

/** Whether the client's file is stored now: its first byte is read. */
async function stored(files: Files, client: string, ref: string) {
  const got = await files.readStream(client, ref, { start: 0, end: 0 });
  if (!got.ok) return false;
  for await (const _ of got.stream) { /* drained, so it is closed */ }
  return true;
}

/** A stored file's type, size and shape; undefined when unreadable. */
export async function adsFileOf(files: Files, client: string,
  ref: string): Promise<AdsFile | undefined> {
  const had = known.get(`${client}/${ref}`);
  if (had) return await stored(files, client, ref) ? had : undefined;
  const type = path.extname(ref).slice(1).toLowerCase();
  const dir = await mkdtemp(path.join(tmpdir(), "ad-file-"));
  try {
    const file = path.join(dir, `file.${type}`);
    if (!(await files.readToFile(client, ref, file)).ok) return undefined;
    const m = await measureFile(file);
    if (!m.width || !m.height) return undefined;
    const got = { type, width: m.width, height: m.height, bytes: m.bytes,
      ...(m.durationS ? { seconds: m.durationS } : {}) };
    known.set(`${client}/${ref}`, got);
    return got;
  } catch { return undefined; } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
