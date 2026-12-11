// A small cache on disk by URL and day: a repeat read costs nothing.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import type { ReadResult } from "./types";

const day = () => new Date().toISOString().slice(0, 10);

function file(dir: string, key: string): string {
  const h = createHash("sha256").update(key).digest("hex").slice(0, 32);
  return `${dir}/${day()}-${h}.json`;
}

/** The cached result of a read, if one was made today. */
export async function cacheGet(dir: string | undefined, key: string):
  Promise<ReadResult | null> {
  if (!dir) return null;
  try {
    return JSON.parse(await readFile(file(dir, key), "utf8"));
  } catch { return null; }
}

/** Keeps a result for the day. */
export async function cachePut(dir: string | undefined, key: string,
  r: ReadResult): Promise<void> {
  if (!dir) return;
  await mkdir(dir, { recursive: true });
  await writeFile(file(dir, key), JSON.stringify(r));
}
