// Files on PostgreSQL: the same references and hashes as the in-memory
// form (a reference is the client, the purpose and a hash of the
// bytes), a row for each file, and the bytes behind a `BlobStore`. A
// file whose bytes no longer match the hash in its name reads as not
// found, as on disk.
import { createHash, randomBytes } from "node:crypto";
import { MarketingClientId, MarketingFileRef } from "@payroll/contract";
import {
  MARKETING_FILE_PURPOSES, marketingFileLimit,
  MARKETING_PUBLIC_PURPOSES, marketingGuard, marketingOk, marketingRefuse,
  marketingStreamFiles, marketingTooLarge,
  type FileBackend, type MarketingClock, type MarketingFiles,
} from "@payroll/marketing/marketing";
import { BlobError, type BlobStore } from "./blobs";
import { forClient } from "./scope";
import type { SqlRunner } from "./sql";
import { S } from "./stmts";

const EXT = /^[a-z0-9]{1,8}$/;
const hashOf = (b: Uint8Array) =>
  createHash("sha256").update(b).digest("hex").slice(0, 24);
const wanted = (ref: string) => /\/([0-9a-f]{24})\.[a-z0-9]+$/.exec(ref)?.[1];
const mismatch = () =>
  marketingRefuse("client-mismatch", "another client's file");

/** Upload addresses in progress, one row each among the client's
 * pieces, so that every copy of the host sees them. */
function slotsOver(db: SqlRunner): NonNullable<FileBackend["slots"]> {
  const ref = (c: string, id: string) => `${c}/slot/${id}`;
  return {
    keep: async (client, id, slot) => {
      const own = forClient(db, client);
      await own.run(S.slotSweep, Date.now() - 86_400_000);
      await own.run(S.pieceAdd, ref(client, id), 0,
        Buffer.from(JSON.stringify(slot)).toString("base64"));
    },
    take: async (client, id) => {
      if (!MarketingClientId.safeParse(client).success) return null;
      const r = await forClient(db, client).run(S.slotTake, ref(client, id));
      const text = r.rows[0]?.text;
      return text ? JSON.parse(Buffer.from(String(text), "base64")
        .toString("utf8")) : null;
    },
  };
}

/** The rows and the blobs as a backend for the streaming calls: the
 * bytes go to the blob store under their pending name, and a file's
 * row is made when it is moved to its own name. */
function backendOver(db: SqlRunner, blobs: BlobStore): FileBackend {
  const sign = blobs.sign?.bind(blobs);
  return {
    slots: slotsOver(db),
    write: (client, ref, s) => blobs.putStream(client, ref, s),
    open: async (client, ref) => {
      const pending = ref.includes("/pending/");
      if (!pending) {
        const r = (await forClient(db, client).run(S.fileGet, ref)).rows[0];
        if (!r || r.store !== blobs.kind) return null;
      }
      return blobs.getStream(client, ref);
    },
    move: async (client, from, to, size) => {
      await blobs.move(client, from, to);
      await forClient(db, client).run(S.filePut, to, size, blobs.kind);
    },
    drop: (client, ref) => blobs.remove(client, ref),
    ...(sign ? { sign: (client: string, ref: string, ttl: number,
      size: number) => sign(client, ref, ttl, size) } : {}),
  };
}

/** Makes the files port; addresses expire by `clock`. */
export function pgFiles(db: SqlRunner, blobs: BlobStore,
  clock: MarketingClock): MarketingFiles {
  const addresses = new Map<string, { ref: string; until: number }>();
  const own = (client: string, ref: string) => typeof ref === "string"
    && ref.startsWith(`${client}/`);
  const row = async (client: string, ref: string) => !MarketingFileRef
    .safeParse(ref).success ? undefined
    : (await forClient(db, client).run(S.fileGet, ref)).rows[0];
  // The bytes, if the file is there and they are the ones its name says.
  const bytesOf = async (client: string, ref: string) => {
    const r = await row(client, ref);
    if (!r || r.store !== blobs.kind) return null;
    const b = await blobs.get(client, ref);
    return b && hashOf(b) === wanted(ref) && b.length === Number(r.size)
      ? b : null;
  };
  const port: MarketingFiles = {
    ...marketingStreamFiles(backendOver(db, blobs), clock),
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
      await blobs.put(client, ref, bytes);
      await forClient(db, client).run(S.filePut, ref, bytes.length,
        blobs.kind);
      return marketingOk({ ref });
    },
    read: async (client, ref) => {
      if (!own(client, ref)) return mismatch();
      const b = await bytesOf(client, ref);
      return b ? marketingOk({ bytes: b })
        : marketingRefuse("not-found", "no such file");
    },
    publicAddress: async (client, ref, ttl) => {
      if (!own(client, ref)) return mismatch();
      const purpose = ref.split("/")[1] ?? "";
      if (!await bytesOf(client, ref)) {
        return marketingRefuse("not-found", "no file");
      }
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
        && (await forClient(db, client).run(S.fileDrop, ref)).rows[0];
      if (!gone) return marketingRefuse("not-found", "no such file");
      await blobs.remove(client, ref);
      for (const [t, a] of addresses) if (a.ref === ref) addresses.delete(t);
      return marketingOk();
    },
  };
  return marketingGuard(speaking(port), "invalid-input");
}

/** A form of bytes that cannot be reached answers with its own words
 * under the port's `invalid-input`, never a throw. */
function speaking(raw: MarketingFiles): MarketingFiles {
  const out: Record<string, unknown> = {};
  for (const name of Object.keys(raw) as (keyof MarketingFiles)[]) {
    out[name] = async (...args: unknown[]) => {
      try {
        return await (raw[name] as (...a: unknown[]) => unknown)(...args);
      } catch (e) {
        if (!(e instanceof BlobError)) throw e;
        return marketingRefuse("invalid-input", `${e.code}: ${e.message}`);
      }
    };
  }
  return out as unknown as MarketingFiles;
}
