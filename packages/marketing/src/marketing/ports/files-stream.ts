// Streams for the Files port: a meter that hashes a stream and counts
// it as it passes (refusing it the moment it is over its limit), and
// the helpers every adapter uses to write a stream to a local file.
import { createHash, randomBytes } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import type { MarketingByteStream } from "./files";

/** A file that went over its limit while it was being read. */
export class MarketingTooLarge extends Error {
  constructor(readonly size: number) { super("the file is too large"); }
}

/** A stream that passes its pieces on, and what they add up to. */
export type MarketingFileMeter = {
  stream: MarketingByteStream;
  /** The size and the hash (24 hex digits) of what has passed. */
  result(): { size: number; hash: string; head: Uint8Array };
};

/** Wraps a stream: counts and hashes it, keeps its first bytes, and
 * throws `MarketingTooLarge` once it passes `limit`. */
export function marketingFileMeter(source: MarketingByteStream, limit: number,
  head = 16): MarketingFileMeter {
  const hash = createHash("sha256");
  let size = 0;
  const first = new Uint8Array(head);
  let kept = 0;
  async function* pass() {
    for await (const piece of source) {
      size += piece.length;
      if (size > limit) throw new MarketingTooLarge(size);
      if (kept < head) {
        const n = Math.min(head - kept, piece.length);
        first.set(piece.subarray(0, n), kept);
        kept += n;
      }
      hash.update(piece);
      yield piece;
    }
  }
  return { stream: pass(), result: () => ({ size,
    hash: hash.digest("hex").slice(0, 24), head: first.subarray(0, kept) }) };
}

/** Writes a stream to a local file, in pieces. */
export async function marketingStreamToFile(stream: MarketingByteStream,
  path: string): Promise<void> {
  await pipeline(Readable.from(stream, { objectMode: false }),
    createWriteStream(path));
}

/** A local file as a stream, in pieces. */
export const marketingFileStream = (path: string): MarketingByteStream =>
  createReadStream(path);

/** A new name part for a file on its way: 24 hex digits. */
export const marketingToken = () => randomBytes(12).toString("hex");
