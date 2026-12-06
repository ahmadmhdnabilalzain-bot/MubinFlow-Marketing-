// Files: bytes kept for a client and a purpose, named by a file
// reference of the contract's shape, and a short-lived public
// address for a media file.
import type { MarketingAnswer } from "./common";

/** What a stored file is for. */
export const MARKETING_FILE_PURPOSES = [
  "logo", "profile", "licence", "catalogue", "other", "media",
  "preview", "master", "evidence", "customer-list", "request-sheet",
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

/** The most bytes one file may hold (the in-memory form's limit). */
export const MARKETING_FILE_MAX_BYTES = 8 * 1024 * 1024;

/** Stored files. */
export interface MarketingFiles {
  /** Stores bytes and returns their file reference. */
  put(client: string, input: {
    purpose: MarketingFilePurposeId; bytes: Uint8Array; extension?: string;
  }): R<{ ref: string }>;
  /** Reads a file's bytes. */
  read(client: string, ref: string): R<{ bytes: Uint8Array }>;
  /** A public address that stops working after `ttlSeconds`. */
  publicAddress(client: string, ref: string, ttlSeconds: number):
  R<{ url: string; expiresAt: string }>;
  /** Removes a file. */
  remove(client: string, ref: string): R<object>;
}
