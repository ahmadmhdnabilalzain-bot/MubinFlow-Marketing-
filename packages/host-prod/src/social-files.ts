// The files of a content order on this host's disk.
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { ScheduleDoors } from "@payroll/marketing-worker-service";

/** The content order's files where its pictures are kept
 * (`<base>/pieces/<client>/<order>/<name>`, tools/lib/social-order-seams):
 * read by the file's own name only, never a path, and nothing outside the
 * order's folder. */
export function socialFiles(base: string): NonNullable<
  ScheduleDoors["files"]> {
  return { theirs: async (client, order) => {
    // the order form's own index of what the client attached
    if (![client, order].every((s) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/
      .test(s))) return [];
    try {
      const l = JSON.parse(await readFile(path.join(base, "files", client,
        order, "index.json"), "utf8")) as { sha256?: unknown }[];
      return l.flatMap((f) => typeof f.sha256 === "string"
        ? [f.sha256] : []);
    } catch { return []; }
  },
  read: async (client, order, name) => {
    const ok = (s: string) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s);
    if (![client, order, name].every(ok)) return null;
    try {
      return new Uint8Array(await readFile(path.join(base, "pieces",
        client, order, name)));
    } catch { return null; }
  },
  path: async (client, order, name) => {
    const ok = (s: string) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s);
    if (![client, order, name].every(ok)) return null;
    const file = path.join(base, "pieces", client, order, name);
    return (await stat(file).catch(() => null))?.isFile() ? file : null;
  } };
}
