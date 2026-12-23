// Files over a folder: the same references and hashes as the in-memory
// form (a reference is the client, the purpose and a hash of the bytes),
// the bytes under `files/` at that path. A file is written whole, then
// renamed into place, so a half-written file is never there to read.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, open, readdir, readFile, rename, stat, unlink }
  from "node:fs/promises";
import { dirname, join } from "node:path";
import { MarketingClientId, MarketingFileRef } from "@payroll/contract";
import {
  MARKETING_FILE_PURPOSES, marketingFileLimit,
  MARKETING_PUBLIC_PURPOSES, marketingGuard, marketingOk, marketingRefuse,
  marketingStreamFiles, marketingStreamToFile, marketingTooLarge,
  type FileBackend, type MarketingClock, type MarketingFiles,
} from "@payroll/marketing/marketing";
import { syncDir, writeWhole } from "./disk";

const EXT = /^[a-z0-9]{1,8}$/;
const hashOf = (b: Uint8Array) =>
  createHash("sha256").update(b).digest("hex").slice(0, 24);
const wanted = (ref: string) => /\/([0-9a-f]{24})\.[a-z0-9]+$/.exec(ref)?.[1];

/** The hash of a file on disk, read in pieces so a large file is never
 * held whole; null when it cannot be read. */
const hashFile = (path: string) => new Promise<string | null>((done) => {
  const h = createHash("sha256");
  createReadStream(path).on("data", (c) => h.update(c))
    .on("error", () => done(null))
    .on("end", () => done(h.digest("hex").slice(0, 24)));
});

/** Upload addresses in progress, a small file each, so that a restart
 * loses none. A rename takes one: only one caller can. */
function slotsOver(dir: string): NonNullable<FileBackend["slots"]> {
  const folder = (client: string) => join(dir, client, "slot");
  return {
    keep: async (client, id, slot) => {
      await mkdir(folder(client), { recursive: true });
      for (const name of await readdir(folder(client))) {
        const at = join(folder(client), name);
        const st = await stat(at).catch(() => null);
        if (st && Date.now() - st.mtimeMs > 86_400_000) {
          await unlink(at).catch(() => {});
        }
      }
      await writeWhole(join(folder(client), id), JSON.stringify(slot));
    },
    take: async (client, id) => {
      if (!MarketingClientId.safeParse(client).success) return null;
      const taken = join(folder(client), `${id}.${randomUUID()}`);
      try { await rename(join(folder(client), id), taken); }
      catch { return null; }
      const slot = JSON.parse(await readFile(taken, "utf8"));
      await unlink(taken).catch(() => {});
      return slot;
    },
  };
}

/** The folder as a backend for the streaming calls: a stream is
 * written to its pending name in pieces, synced, and renamed. */
function backendOver(dir: string): FileBackend {
  const where = (ref: string) => join(dir, ref);
  return {
    slots: slotsOver(dir),
    write: async (_c, ref, s) => {
      await mkdir(dirname(where(ref)), { recursive: true });
      await marketingStreamToFile(s, where(ref));
      const fh = await open(where(ref), "r+");
      try { await fh.sync(); } finally { await fh.close(); }
    },
    open: async (_c, ref) => {
      const st = await stat(where(ref)).catch(() => null);
      return st?.isFile() ? { stream: createReadStream(where(ref)),
        size: st.size } : null;
    },
    openRange: async (_c, ref, start, end) => {
      const st = await stat(where(ref)).catch(() => null);
      return st?.isFile() ? { size: st.size, stream: createReadStream(
        where(ref), { start, end: Math.min(end, st.size - 1) }) } : null;
    },
    move: async (_c, from, to) => {
      const made = await mkdir(dirname(where(to)), { recursive: true });
      await rename(where(from), where(to));
      await syncDir(where(to));
      if (made) await syncDir(dirname(where(to)));
    },
    drop: async (_c, ref) => { await unlink(where(ref)).catch(() => {}); },
  };
}

/** Makes the files port over `dir`; addresses expire by `clock`. The
 * folder also answers the address it gives for an upload, by
 * `receiveUpload`; `uploadBase` is where that address points. */
export function openFileFiles(dir: string, clock: MarketingClock,
  uploadBase?: string): MarketingFiles {
  const streaming = marketingStreamFiles(
    backendOver(dir), clock, uploadBase);
  const addresses = new Map<string, { ref: string; until: number }>();
  const own = (client: string, ref: string) => typeof ref === "string"
    && ref.startsWith(`${client}/`);
  const where = (ref: string) => join(dir, ref);
  // Whether the file is there and its bytes are the ones the name says.
  const intact = async (ref: string) =>
    MarketingFileRef.safeParse(ref).success
    && await hashFile(where(ref)) === wanted(ref);
  const bytesOf = async (ref: string) => {
    if (!await intact(ref)) return null;
    const b = await readFile(where(ref)).catch(() => null);
    // A view of the buffer read, not a second copy of a large file.
    return b ? new Uint8Array(b.buffer, b.byteOffset, b.length) : null;
  };
  const mismatch = () =>
    marketingRefuse("client-mismatch", "another client's file");
  const port: MarketingFiles = {
    ...streaming,
    put: async (client, { purpose, bytes, extension }) => {
      const ext = extension ?? "bin";
      if (!MARKETING_FILE_PURPOSES.includes(purpose) || !EXT.test(ext)
        || !(bytes instanceof Uint8Array)
        || bytes.length > marketingFileLimit(purpose)) {
        return marketingRefuse("invalid-input", bytes instanceof Uint8Array
          && bytes.length > marketingFileLimit(purpose)
          ? marketingTooLarge(purpose, bytes.length)
          : "the purpose or the type is not one we keep");
      }
      const ref = `${client}/${purpose}/${hashOf(bytes)}.${ext}`;
      if (!MarketingFileRef.safeParse(ref).success) {
        return marketingRefuse("invalid-input", "not a safe file name");
      }
      if (!await intact(ref)) await store(where(ref), bytes);
      return marketingOk({ ref });
    },
    read: async (client, ref) => {
      if (!own(client, ref)) return mismatch();
      const b = await bytesOf(ref);
      return b ? marketingOk({ bytes: b })
        : marketingRefuse("not-found", "no such file");
    },
    publicAddress: async (client, ref, ttl) => {
      if (!own(client, ref)) return mismatch();
      const purpose = ref.split("/")[1] ?? "";
      if (!await intact(ref)) return marketingRefuse("not-found", "no file");
      if (!MARKETING_PUBLIC_PURPOSES.includes(purpose)
        || !Number.isInteger(ttl) || ttl < 1 || ttl > 86_400) {
        return marketingRefuse(MARKETING_PUBLIC_PURPOSES.includes(purpose)
          ? "invalid-input" : "not-public", "no public address for this");
      }
      const now = await clock.now();
      if (!now.ok) return marketingRefuse("invalid-input", "no clock");
      const until = Date.parse(now.instant) + ttl * 1000;
      const token = randomBytes(12).toString("base64url");
      addresses.set(token, { ref, until });
      return marketingOk({ url: `https://files.example.invalid/${token}`,
        expiresAt: new Date(until).toISOString() });
    },
    remove: async (client, ref) => {
      if (!own(client, ref)) return mismatch();
      const gone = MarketingFileRef.safeParse(ref).success
        && await unlink(where(ref)).then(() => true, () => false);
      if (!gone) return marketingRefuse("not-found", "no such file");
      await syncDir(where(ref));
      for (const [t, a] of addresses) if (a.ref === ref) addresses.delete(t);
      return marketingOk();
    },
  };
  return marketingGuard(port, "invalid-input");
}

async function store(path: string, bytes: Uint8Array) {
  const made = await mkdir(dirname(path), { recursive: true });
  await writeWhole(path, bytes);
  // A folder made just now is itself named in its parent: sync them up.
  if (!made) return;
  for (let d = dirname(path); ; d = dirname(d)) {
    await syncDir(d);
    if (d === made) return;
  }
}
