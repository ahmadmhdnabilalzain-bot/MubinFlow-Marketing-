// The content of a built site as one hash: every file's relative path
// and bytes, in path order. No dates and no build ids enter it.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** The hash of a folder, or null where there is nothing to read. */
export function buildHash(dir: string): string | null {
  try {
    const files = fs.readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort();
    if (files.length === 0) return null;
    const all = createHash("sha256");
    for (const f of files) {
      const bytes = fs.readFileSync(path.join(dir, f));
      all.update(JSON.stringify([f.split(path.sep).join("/"), bytes.length]));
      all.update(bytes);
    }
    return all.digest("hex");
  } catch {
    return null;
  }
}
