// The SHA-256 of a file, read in pieces of 1 MiB: a finished film is
// hundreds of megabytes and is never held whole to be hashed.
import { createHash } from "node:crypto";
import fs from "node:fs";

/** The SHA-256 of the file at `file`, as 64 hex digits. */
export function sha256File(file: string): string {
  const h = createHash("sha256");
  const piece = Buffer.allocUnsafe(1 << 20);
  const fd = fs.openSync(file, "r");
  try {
    for (;;) {
      const n = fs.readSync(fd, piece, 0, piece.length, null);
      if (n === 0) break;
      h.update(piece.subarray(0, n));
    }
  } finally { fs.closeSync(fd); }
  return h.digest("hex");
}
