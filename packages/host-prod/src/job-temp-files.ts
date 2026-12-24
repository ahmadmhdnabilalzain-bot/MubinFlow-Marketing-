// The disk clean's ports over the job folders, for their temporary files
// only: what an interrupted write or download left (`.tmp`, `.part`),
// once a day old. A made file is never listed, nothing goes to storage
// and nothing outside the client's own job folders can be removed.
import fs from "node:fs/promises";
import path from "node:path";
import type { DiskPorts, WorkFile } from "@payroll/marketing-worker-service";

const LEFTOVER = /\.(tmp|part)$/;
/** A younger one may still be being written. */
const OLD_MS = 24 * 3600_000;

async function walk(dir: string): Promise<string[]> {
  const all = await fs.readdir(dir, { withFileTypes: true }).catch((x) => {
    if (x.code === "ENOENT") return [];
    throw x;
  });
  const out: string[] = [];
  for (const e of all) {
    const at = path.join(dir, e.name);
    // a link is neither: it is never followed and never removed
    if (e.isDirectory()) out.push(...await walk(at));
    else if (e.isFile() && LEFTOVER.test(e.name)) out.push(at);
  }
  return out;
}

export function tempDisk(root: string,
  numberOf: (client: string) => Promise<string | null>): DiskPorts {
  const jobs = async (client: string) => {
    const n = await numberOf(client);
    return n && /^C-\d{4,}$/.test(n)
      ? path.resolve(root, "clients", n, "jobs") : null;
  };
  return {
    files: async (client) => {
      const base = await jobs(client);
      const out: WorkFile[] = [];
      for (const file of base ? await walk(base) : []) {
        const s = await fs.stat(file);
        if (Date.now() - s.mtimeMs < OLD_MS) continue;
        out.push({ path: file, month: s.mtime.toISOString().slice(0, 7),
          kind: "temp", bytes: s.size, stored: false });
      }
      return out;
    },
    months: async () => [],
    usedBytes: async () => 0,
    store: async () => ({ ok: false,
      message: "a temporary file is never stored" }),
    remove: async (client, file) => {
      const base = await jobs(client);
      const at = path.resolve(file);
      if (!base || !at.startsWith(`${base}${path.sep}`)
        || !LEFTOVER.test(at)) {
        throw new Error("not a temporary file of this client's jobs");
      }
      await fs.rm(at);
    },
  };
}
