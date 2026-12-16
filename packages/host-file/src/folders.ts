// The folders of the clients on disk (LEDGER 4ki): the tree the Store
// gives for a job or a client, written under a root as plain files.
// The Store stays the record; the tree is made from it again each
// time, so writing it twice leaves the same files.
import { mkdir } from "node:fs/promises";
import { dirname, isAbsolute, join, normalize } from "node:path";
import {
  marketingClientFolder, marketingJobFolder, type MarketingFolderFile,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { writeWhole } from "./disk";

/** Writes a tree under `root`; a folder is made, a file is written
 * whole. Refuses a path that leaves the root. */
export async function writeFolderTree(root: string,
  files: MarketingFolderFile[]): Promise<string[]> {
  const written: string[] = [];
  for (const f of files) {
    const rel = normalize(f.path);
    if (isAbsolute(rel) || rel.startsWith("..")) {
      throw new Error(`a folder path leaves its root: ${f.path}`);
    }
    const at = join(root, rel);
    if (f.content === undefined) { await mkdir(at, { recursive: true }); }
    else {
      await mkdir(dirname(at), { recursive: true });
      await writeWhole(at, f.content);
    }
    written.push(f.path);
  }
  return written;
}

/** Writes one client's folder: its profile and all its jobs. */
export async function writeClientFolder(store: MarketingStoreOps,
  root: string, client: string): Promise<string[]> {
  const r = await marketingClientFolder(store, client);
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  return writeFolderTree(root, r.files);
}

/** Writes one job's folder. */
export async function writeJobFolder(store: MarketingStoreOps,
  root: string, client: string, job: string): Promise<string[]> {
  const r = await marketingJobFolder(store, client, job);
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  return writeFolderTree(root, r.files);
}
