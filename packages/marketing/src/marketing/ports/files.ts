// Files: bytes kept for a client and a purpose, named by a file
// reference of the contract's shape, and a short-lived public
// address for a media file.
import type { MarketingAnswer } from "./common";

/** What a stored file is for. */
export const MARKETING_FILE_PURPOSES = [
  "logo", "profile", "licence", "catalogue", "other", "media",
  "preview", "master", "evidence", "customer-list", "request-sheet",
  "model",
] as const;
/** One purpose a file may be stored for. */
export type MarketingFilePurposeId = (typeof MARKETING_FILE_PURPOSES)[number];

/** The purposes whose files may have a public address. */
export const MARKETING_PUBLIC_PURPOSES: readonly string[] =
  ["media", "preview"];

/** Why Files refused. */
export type MarketingFilesCode =
  | "invalid-input" // purpose, name or size not accepted
  | "not-found" // no such file
  | "client-mismatch" // the file belongs to another client
  | "not-public"; // this purpose never has a public address

type R<T extends object> = Promise<MarketingAnswer<T, MarketingFilesCode>>;

/** The most bytes one file may hold, unless its purpose says more. */
export const MARKETING_FILE_MAX_BYTES = 8 * 1024 * 1024;

/** The purposes that may hold more than the default: a client's film
 * is larger than a logo (4wj: at least 500 MB is taken, with room, so
 * 2 GB), and a client's own 3D model may be 200 MB. */
export const MARKETING_FILE_LIMITS: Readonly<Record<string, number>> = {
  media: 2 * 1024 * 1024 * 1024,
  model: 200 * 1024 * 1024,
};

/** The most bytes a file of this purpose may hold. */
export function marketingFileLimit(purpose: string): number {
  return Object.hasOwn(MARKETING_FILE_LIMITS, purpose)
    ? MARKETING_FILE_LIMITS[purpose]! : MARKETING_FILE_MAX_BYTES;
}

/** The bytes of a file in pieces, so a large file is never held
 * whole. */
export type MarketingByteStream = AsyncIterable<Uint8Array>;

/** Stored files. The byte calls (`put`, `read`) hold a whole file in
 * memory: they are for small files. A film goes by the stream calls
 * (`putStream`, `putFile`, `readStream`, `readToFile`) or straight to
 * storage by a signed address (`uploadAddress`, `finishUpload`). */
export interface MarketingFiles {
  /** Stores bytes and returns their file reference. */
  put(client: string, input: {
    purpose: MarketingFilePurposeId; bytes: Uint8Array; extension?: string;
  }): R<{ ref: string }>;
  /** Reads a file's bytes. */
  read(client: string, ref: string): R<{ bytes: Uint8Array }>;
  /** Stores a stream in pieces; refuses a file over the purpose's limit
   * as soon as it is seen to be over. */
  putStream(client: string, input: {
    purpose: MarketingFilePurposeId; stream: MarketingByteStream;
    extension?: string;
  }): R<{ ref: string; size: number }>;
  /** Stores the file at a local path, read in pieces. */
  putFile(client: string, input: {
    purpose: MarketingFilePurposeId; path: string; extension?: string;
  }): R<{ ref: string; size: number }>;
  /** Reads a file as a stream, with its whole size. With `range` (both
   * ends included, as in an HTTP `Range`) the stream holds those bytes
   * only; a range outside the file is refused. */
  readStream(client: string, ref: string,
    range?: { start: number; end: number }):
  R<{ stream: MarketingByteStream; size: number }>;
  /** Writes a file to a local path, in pieces. */
  readToFile(client: string, ref: string, path: string):
  R<{ size: number }>;
  /** A signed address the browser sends one file to, straight to
   * storage. The size and type are checked again by `finishUpload`. */
  uploadAddress(client: string, input: {
    purpose: MarketingFilePurposeId; name: string; size: number;
    ttlSeconds: number;
  }): R<{ upload: string; url: string; method: "PUT";
    headers: Record<string, string>; expiresAt: string }>;
  /** The server's own answer to an upload address, for a store that is
   * not reached by a signed address of its own (a folder, a database):
   * takes the browser's send as a stream. The object store answers
   * "invalid-input": the browser sends to the address it was given. */
  receiveUpload(token: string, stream: MarketingByteStream,
    client: string): R<object>;
  /** After the browser's send: checks the size and the type of what
   * arrived, and keeps it as a file. Anything refused is removed. */
  finishUpload(client: string, upload: string):
  R<{ ref: string; size: number }>;
  /** A public address that stops working after `ttlSeconds`. */
  publicAddress(client: string, ref: string, ttlSeconds: number):
  R<{ url: string; expiresAt: string }>;
  /** Removes a file. */
  remove(client: string, ref: string): R<object>;
}
