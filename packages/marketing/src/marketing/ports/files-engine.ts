// The streaming half of every Files adapter, written once. An adapter
// gives it a `FileBackend` (how bytes are written, opened, moved and
// dropped under a name) and gets back `putStream`, `putFile`,
// `readStream`, `readToFile`, `uploadAddress` and `finishUpload`, with
// the same limits, words and checks wherever the bytes are kept. A
// file is written under a pending name, measured and hashed as it
// passes, and moved to its own name only when it is whole and within
// its limit; a refused or failed file leaves nothing behind.
import { createHash } from "node:crypto";
import { stat, unlink } from "node:fs/promises";
import { MarketingFileRef } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "./common";
import { marketingCloseStream } from "./files-use";
import type { MarketingClock } from "./clock";
import { marketingSealedFilm } from "./files-seal";
import {
  MARKETING_FILE_PURPOSES, marketingFileLimit, type MarketingByteStream,
  type MarketingFiles,
} from "./files";
import {
  marketingNameWhy, marketingPendingParse, marketingPendingRef,
  marketingTooLarge, marketingTypeWhy, MARKETING_SNIFF_BYTES,
} from "./files-rules";
import {
  marketingFileStream, marketingFileMeter, marketingStreamToFile,
  marketingToken, MarketingTooLarge,
} from "./files-stream";

const EXT = /^[a-z0-9]{1,8}$/;

/** How an adapter keeps bytes under a name. */
export type FileBackend = {
  /** Writes the stream under the name, replacing what was there. */
  write(client: string, ref: string, s: MarketingByteStream): Promise<void>;
  /** The bytes under a name as a stream, with their size; null if none. */
  open(client: string, ref: string):
  Promise<{ stream: MarketingByteStream; size: number } | null>;
  /** The same as `open`, for bytes `start` to `end` (both included)
   * only; absent when the store cannot read a part, and the engine then
   * reads from the start and drops what is not asked for. */
  openRange?(client: string, ref: string, start: number, end: number):
  Promise<{ stream: MarketingByteStream; size: number } | null>;
  /** Renames a file; the name it is moved to is replaced. */
  move(client: string, from: string, to: string, size: number):
  Promise<void>;
  /** Takes a file away; no error if there is none. */
  drop(client: string, ref: string): Promise<void>;
  /** A signed address the browser sends a file to, straight to the
   * store; absent when the store has none (the server's own folder or
   * database answers by `receiveUpload`). */
  sign?(client: string, ref: string, ttlSeconds: number, size: number):
  Promise<{ url: string; headers: Record<string, string> }>;
  /** Where upload addresses in progress are kept, so that a restart or
   * a second copy loses none; memory when absent. */
  slots?: UploadSlots;
};

/** One address in progress: the name it writes to, and its end. */
export type UploadSlot = { ref: string; until: number };

/** The addresses of each client, under the hash of the token. */
export type UploadSlots = {
  keep(client: string, id: string, slot: UploadSlot): Promise<void>;
  /** Takes it away and says what it was; one caller gets it. */
  take(client: string, id: string): Promise<UploadSlot | null>;
};

const slotId = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function memorySlots(): UploadSlots {
  const held = new Map<string, UploadSlot>();
  return {
    keep: async (c, id, slot) => { held.set(`${c}/${id}`, slot); },
    take: async (c, id) => {
      const slot = held.get(`${c}/${id}`) ?? null;
      held.delete(`${c}/${id}`);
      return slot;
    },
  };
}

/** The seven calls the engine gives back. */
export type FilesEngine = Pick<MarketingFiles, "putStream" | "putFile"
| "readStream" | "readToFile" | "uploadAddress" | "receiveUpload"
| "finishUpload">;
type Stream = FilesEngine;

/** Why a file of this purpose, type and size is not taken, or null. */
export function marketingPutWhy(purpose: string, ext: string, size = 0):
string | null {
  if (!(MARKETING_FILE_PURPOSES as readonly string[]).includes(purpose)) {
    return `"${purpose}" is not a purpose a file is kept for`;
  }
  if (!EXT.test(ext)) return `"${ext}" is not a file type name`;
  return size > marketingFileLimit(purpose) ? marketingTooLarge(purpose,
    size) : null;
}

const no = (why: string) => marketingRefuse("invalid-input", why);
const own = (client: string, ref: unknown) => typeof ref === "string"
  && ref.startsWith(`${client}/`) && MarketingFileRef.safeParse(ref).success;
const hashOf = (ref: string) =>
  /\/([0-9a-f]{24})\.[a-z0-9]+$/.exec(ref)?.[1];

/** Makes the six calls over a backend. `local` is the address the
 * server's own folder gives out for an upload. */
export function marketingStreamFiles(b: FileBackend, clock: MarketingClock,
  local = "https://files.example.invalid/upload"): FilesEngine {
  const slots = b.slots ?? memorySlots();
  const settle = async (client: string, pending: string, purpose: string,
    ext: string, size: number, hash: string) => {
    const ref = `${client}/${purpose}/${hash}.${ext}`;
    if (!MarketingFileRef.safeParse(ref).success) {
      await b.drop(client, pending);
      return no("not a safe file name");
    }
    await b.move(client, pending, ref, size);
    return marketingOk({ ref, size });
  };
  const putStream: Stream["putStream"] = async (client, i) => {
    const ext = i.extension ?? "bin";
    const why = marketingPutWhy(i.purpose, ext);
    if (why) return no(why);
    const pending = marketingPendingRef(client, i.purpose, ext,
      marketingToken());
    const m = marketingFileMeter(i.stream, marketingFileLimit(i.purpose));
    try { await b.write(client, pending, m.stream); } catch (e) {
      await b.drop(client, pending);
      if (e instanceof MarketingTooLarge) {
        return no(marketingTooLarge(i.purpose, e.size));
      }
      throw e;
    }
    const r = m.result();
    return settle(client, pending, i.purpose, ext, r.size, r.hash);
  };
  const putFile: Stream["putFile"] = async (client, i) => {
    const s = await stat(i.path).catch(() => null);
    if (!s?.isFile()) return no("there is no file at that path");
    const ext = i.extension ?? (i.path.split(".").pop() ?? "bin")
      .toLowerCase();
    // a path is a file made here; what is sent in comes as bytes
    const sealed = i.purpose === "media" && ext === "mp4"
      ? await marketingSealedFilm(i.path) : null;
    try {
      return await putStream(client, { purpose: i.purpose, extension: ext,
        stream: marketingFileStream(sealed?.path ?? i.path) });
    } finally {
      await sealed?.drop();
    }
  };
  const readStream: Stream["readStream"] = async (client, ref, range) => {
    if (!own(client, ref)) return marketingRefuse(
      typeof ref === "string" && MarketingFileRef.safeParse(ref).success
        ? "client-mismatch" : "not-found", "no file of this client");
    if (range) return ranged(client, ref, range);
    const o = await b.open(client, ref);
    if (!o) return marketingRefuse("not-found", "no such file");
    const m = marketingFileMeter(o.stream, Number.MAX_SAFE_INTEGER);
    async function* checked() {
      yield* m.stream;
      const r = m.result();
      if (r.hash !== hashOf(ref) || r.size !== o!.size) {
        throw new Error("the stored file is not the one its name says");
      }
    }
    return marketingOk({ stream: checked(), size: o.size });
  };
  /** A part of a file: the store's own part-read if it has one, else
   * the pieces before it are dropped as they pass. */
  const ranged = async (client: string, ref: string,
    r: { start: number; end: number }) => {
    const ok = Number.isInteger(r.start) && Number.isInteger(r.end)
      && r.start >= 0 && r.end >= r.start;
    const o = ok ? (b.openRange ? await b.openRange(client, ref, r.start,
      r.end) : await b.open(client, ref)) : null;
    if (!ok || (o && r.end >= o.size)) {
      if (o) await marketingCloseStream(o.stream);
      return no("that part is outside the file");
    }
    if (!o) return marketingRefuse("not-found", "no such file");
    if (b.openRange) return marketingOk({ stream: o.stream, size: o.size });
    async function* part() {
      let at = 0;
      for await (const p of o!.stream) {
        const from = Math.max(0, r.start - at);
        const to = Math.min(p.length, r.end + 1 - at);
        if (to > from) yield p.subarray(from, to);
        at += p.length;
        if (at > r.end) return;
      }
    }
    return marketingOk({ stream: part(), size: o.size });
  };
  const readToFile: Stream["readToFile"] = async (client, ref, path) => {
    const r = await readStream(client, ref);
    if (!r.ok) return r;
    try { await marketingStreamToFile(r.stream, path); } catch (e) {
      await unlink(path).catch(() => undefined);
      throw e;
    }
    return marketingOk({ size: r.size });
  };
  const uploadAddress: Stream["uploadAddress"] = async (client, i) => {
    const why = marketingNameWhy(i.purpose, String(i.name));
    if (why) return no(why);
    const limit = marketingFileLimit(i.purpose);
    if (!Number.isInteger(i.size) || i.size < 1) return no("the file is empty");
    if (i.size > limit) return no(marketingTooLarge(i.purpose, i.size));
    if (!Number.isInteger(i.ttlSeconds) || i.ttlSeconds < 1
      || i.ttlSeconds > 86_400) return no("the address lives 1 to 86400 s");
    const now = await clock.now();
    if (!now.ok) return no("no clock");
    const until = Date.parse(now.instant) + i.ttlSeconds * 1000;
    const ext = i.name.toLowerCase().split(".").pop()!;
    const ref = marketingPendingRef(client, i.purpose, ext,
      marketingToken());
    const expiresAt = new Date(until).toISOString();
    if (b.sign) {
      const s = await b.sign(client, ref, i.ttlSeconds, i.size);
      return marketingOk({ upload: ref, method: "PUT" as const,
        url: s.url, headers: s.headers, expiresAt });
    }
    const token = marketingToken();
    await slots.keep(client, slotId(token), { ref, until });
    return marketingOk({ upload: ref, method: "PUT" as const,
      url: `${local}/${token}`, headers: {}, expiresAt });
  };
  const receiveUpload: FilesEngine["receiveUpload"] = async (token, s,
    client) => {
    if (b.sign) return no("send the file to the address it was given");
    const now = await clock.now();
    if (!now.ok) return no("no clock");
    // taken before the bytes are read: an address is used once
    const id = slotId(token);
    const slot = await slots.take(client, id);
    if (!slot || Date.parse(now.instant) > slot.until) {
      return no("this upload address has expired");
    }
    const p = marketingPendingParse(client, slot.ref)!;
    const m = marketingFileMeter(s, marketingFileLimit(p.purpose));
    try { await b.write(client, slot.ref, m.stream); } catch (e) {
      await b.drop(client, slot.ref);
      // a send that broke off may be made again
      await slots.keep(client, id, slot);
      return no(e instanceof MarketingTooLarge
        ? marketingTooLarge(p.purpose, e.size) : "the file did not arrive");
    }
    return marketingOk();
  };
  const head = async (client: string, ref: string) => {
    const o = await b.open(client, ref);
    if (!o) return null;
    const got: Uint8Array[] = [];
    let n = 0;
    for await (const piece of o.stream) {
      got.push(piece);
      n += piece.length;
      if (n >= MARKETING_SNIFF_BYTES) break;
    }
    return Buffer.concat(got).subarray(0, MARKETING_SNIFF_BYTES);
  };
  const finishUpload: Stream["finishUpload"] = async (client, upload) => {
    const p = marketingPendingParse(client, String(upload));
    if (!p) return no("that is not an upload address we gave out");
    const o = await b.open(client, upload);
    if (!o) return marketingRefuse("not-found", "nothing has arrived yet");
    const bad = o.size > marketingFileLimit(p.purpose)
      ? marketingTooLarge(p.purpose, o.size)
      : marketingTypeWhy(p.purpose, p.ext, (await head(client, upload))!);
    if (bad) {
      await marketingCloseStream(o.stream);
      await b.drop(client, upload);
      return no(bad);
    }
    const m = marketingFileMeter(o.stream, marketingFileLimit(p.purpose));
    for await (const _piece of m.stream) { /* hashed as it passes */ }
    const r = m.result();
    return settle(client, upload, p.purpose, p.ext, r.size, r.hash);
  };
  return { putStream, putFile, readStream, readToFile, uploadAddress,
    finishUpload, receiveUpload };
}
