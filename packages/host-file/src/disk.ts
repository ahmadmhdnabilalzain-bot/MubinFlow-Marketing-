// Small durable-disk helpers shared by the forms.
import { open, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

/** Syncs the folder that holds `path`, so a new name survives a crash. */
export async function syncDir(path: string): Promise<void> {
  const fh = await open(dirname(path), "r");
  try { await fh.sync(); } finally { await fh.close(); }
}

/** Writes a whole file so it is never seen half written: a sibling
 * file is written and synced, then renamed over the name. */
export async function writeWhole(path: string, data: string | Uint8Array):
Promise<void> {
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile(tmp, data);
  const fh = await open(tmp, "r+");
  try { await fh.sync(); } finally { await fh.close(); }
  await rename(tmp, path);
  await syncDir(path);
}
