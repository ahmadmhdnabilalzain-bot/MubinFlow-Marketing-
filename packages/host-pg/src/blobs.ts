// The bytes of a file, behind one small interface with two forms:
// in the database in pieces (`blobs-db.ts`), and in an object store
// that speaks the S3 interface (`blobs-object.ts`). A form knows
// nothing of clients' rules or limits; the Files port decides those.

/** Where the bytes of a file are kept. */
export interface BlobStore {
  readonly kind: "db" | "object";
  /** Keeps the bytes under a reference; the same bytes again are fine. */
  put(client: string, ref: string, bytes: Uint8Array): Promise<void>;
  /** The bytes, or null if there are none under that reference. */
  get(client: string, ref: string): Promise<Uint8Array | null>;
  /** Takes the bytes away; no error if there were none. */
  remove(client: string, ref: string): Promise<void>;
  /** Keeps a stream under a reference, in pieces: a large file is
   * never held whole. */
  putStream(client: string, ref: string, s: AsyncIterable<Uint8Array>):
  Promise<void>;
  /** The bytes as a stream with their size, or null if there are none. */
  getStream(client: string, ref: string):
  Promise<{ stream: AsyncIterable<Uint8Array>; size: number } | null>;
  /** Renames the bytes of one reference to another's. */
  move(client: string, from: string, to: string): Promise<void>;
  /** A signed address the browser sends the bytes to, straight to the
   * store (the object form only). */
  sign?(client: string, ref: string, ttlSeconds: number, size: number,
    at?: Date): Promise<{ url: string; headers: Record<string, string> }>;
}

/** Why a form of bytes could not do what was asked. */
export class BlobError extends Error {
  constructor(readonly code: "not-connected" | "refused" | "unreachable",
    message: string) {
    super(message);
  }
}
