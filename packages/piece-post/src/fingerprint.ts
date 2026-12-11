import { createHash } from "node:crypto";

/** sha-256 of a file's bytes, in hex. */
export const fingerprint = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");
