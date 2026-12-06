// Files over a folder: the same references and hashes as the in-memory
// form (a reference is the client, the purpose and a hash of the bytes),
// the bytes under `files/` at that path. A file is written whole, then
// renamed into place, so a half-written file is never there to read.
import { createHash, randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { MarketingFileRef } from "@payroll/contract";
import {
  MARKETING_FILE_PURPOSES, marketingFileLimit,
  MARKETING_PUBLIC_PURPOSES, marketingGuard, marketingOk, marketingRefuse,
  type MarketingClock, type MarketingFiles,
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

/** Makes the files port over `dir`; addresses expire by `clock`. */
export function openFileFiles(dir: string, clock: MarketingClock):
MarketingFiles {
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
    put: async (client, { purpose, bytes, extension }) => {
      const ext = extension ?? "bin";
      if (!MARKETING_FILE_PURPOSES.includes(purpose) || !EXT.test(ext)
        || !(bytes instanceof Uint8Array)
        || bytes.length > marketingFileLimit(purpose)) {
        return marketingRefuse("invalid-input", "purpose, type or size");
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
