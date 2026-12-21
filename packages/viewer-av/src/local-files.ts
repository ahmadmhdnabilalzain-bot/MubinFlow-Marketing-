// A read-only Files port over one folder on disk, so the viewer can
// take a local file (the study of an account keeps its downloads
// outside git). Only the reads work; a ref is the path under `root`,
// and a film is read in pieces, never held whole.
import { createReadStream } from "node:fs";
import { copyFile, readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { MarketingFiles } from "@payroll/marketing/marketing";

export function localFiles(root: string): MarketingFiles {
  const no = async () => ({ ok: false as const, code: "invalid-input" as const,
    message: "this Files port only reads" });
  const found = async (ref: string) => {
    const full = path.resolve(root, ref);
    if (!full.startsWith(path.resolve(root) + path.sep)) {
      return { ok: false as const, code: "invalid-input" as const,
        message: "outside root" };
    }
    const st = await stat(full).catch(() => null);
    return st?.isFile() ? { ok: true as const, full, size: st.size }
      : { ok: false as const, code: "not-found" as const,
        message: "no such file" };
  };
  return {
    put: no, remove: no, putStream: no, putFile: no, uploadAddress: no,
    receiveUpload: no, finishUpload: no,
    publicAddress: async () => ({ ok: false as const,
      code: "not-public" as const, message: "no public address" }),
    async read(_client, ref) {
      const f = await found(ref);
      if (!f.ok) return f;
      try {
        return { ok: true, bytes: new Uint8Array(await readFile(f.full)) };
      } catch {
        return { ok: false, code: "not-found", message: "no such file" };
      }
    },
    async readStream(_client, ref) {
      const f = await found(ref);
      return f.ok ? { ok: true, size: f.size,
        stream: createReadStream(f.full) } : f;
    },
    async readToFile(_client, ref, to) {
      const f = await found(ref);
      if (!f.ok) return f;
      await copyFile(f.full, to);
      return { ok: true, size: f.size };
    },
  };
}
