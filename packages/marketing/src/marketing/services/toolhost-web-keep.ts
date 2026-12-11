// Keeps the files of a capture as the client's own, and turns the
// manifest into one that holds ids, never bytes or folder paths.
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { marketingFileLimit } from "../ports";
import type { MarketingToolEnv } from "./toolhost-types";

/** The purpose under which the pictures of a capture are kept. */
const PURPOSE = "evidence";
const KEEP = /\.(png|webm)$/;

export type Kept = { name: string; ref: string };

/** Stores the pictures and the recording of a capture's folder.
 * What cannot be kept (too large, refused) is named in `left`. */
export async function marketingWebKeep(env: MarketingToolEnv,
  dir: string, names: string[]):
  Promise<{ kept: Kept[]; left: string[] }> {
  const kept: Kept[] = [];
  const left: string[] = [];
  for (const name of names.filter((n) => KEEP.test(n))) {
    const file = join(dir, name);
    try {
      if (statSync(file).size > marketingFileLimit(PURPOSE)) {
        left.push(`${name}: too large to keep`);
        continue;
      }
      const put = await env.ports.files.put(env.run.client, {
        purpose: PURPOSE, bytes: new Uint8Array(readFileSync(file)),
        extension: name.split(".").pop() as string });
      if (put.ok) kept.push({ name, ref: put.ref });
      else left.push(`${name}: not kept`);
    } catch {
      left.push(`${name}: not kept`);
    }
  }
  return { kept, left };
}

/** The value with each kept file's name replaced by `file:<id>`. */
export function marketingWebRefs(v: unknown, kept: readonly Kept[],
  depth = 0): unknown {
  if (depth > 20) return null;
  if (typeof v === "string") {
    const k = kept.find((x) => x.name === v);
    return k ? `file:${k.ref}` : v;
  }
  if (Array.isArray(v)) {
    return v.map((x) => marketingWebRefs(x, kept, depth + 1));
  }
  if (v !== null && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, marketingWebRefs(x, kept, depth + 1)]));
  }
  return v;
}
