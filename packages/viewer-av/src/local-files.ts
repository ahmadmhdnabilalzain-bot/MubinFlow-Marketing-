// A read-only Files port over one folder on disk, so the viewer can
// take a local file (the study of an account keeps its downloads
// outside git). Only `read` works; a ref is the path under `root`.
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { MarketingFiles } from "@payroll/marketing/marketing";

export function localFiles(root: string): MarketingFiles {
  const no = async () => ({ ok: false as const, code: "invalid-input" as const,
    message: "this Files port only reads" });
  return {
    put: no, remove: no,
    publicAddress: async () => ({ ok: false as const,
      code: "not-public" as const, message: "no public address" }),
    async read(_client, ref) {
      const full = path.resolve(root, ref);
      if (!full.startsWith(path.resolve(root) + path.sep)) {
        return { ok: false, code: "invalid-input", message: "outside root" };
      }
      try {
        return { ok: true, bytes: new Uint8Array(await readFile(full)) };
      } catch {
        return { ok: false, code: "not-found", message: "no such file" };
      }
    },
  };
}
