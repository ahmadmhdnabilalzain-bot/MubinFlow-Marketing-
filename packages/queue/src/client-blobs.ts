// Files in the object store under the client's own prefix. The Files
// port's references already begin with the client's id
// (`<client>/<purpose>/<hash>.<ext>`), and the object form keys an
// object by the reference. This wrapper makes that a rule the store
// cannot be talked out of: a client may put, read or remove only a
// reference under its own prefix, and one that could climb out of it
// (`..`, an empty part, a stray character) is refused before any
// request is made.
import { MarketingClientId } from "@payroll/contract";
import { BlobError, type BlobStore } from "@payroll/marketing-host-pg";

/** The prefix of one client's objects. */
export const clientPrefix = (client: string) => `${client}/`;

function checked(client: string, ref: string): string {
  if (!MarketingClientId.safeParse(client).success) {
    throw new BlobError("refused", "a file needs a client");
  }
  const ok = typeof ref === "string" && ref.startsWith(clientPrefix(client))
    && /^[A-Za-z0-9._/-]+$/.test(ref) && !ref.includes("..")
    && !ref.includes("//") && !ref.endsWith("/");
  if (!ok) {
    throw new BlobError("refused", "that file is not under the client's "
      + "own prefix");
  }
  return ref;
}

/** Wraps a store so a client reaches only its own prefix. */
export function prefixedBlobs(inner: BlobStore): BlobStore {
  return {
    kind: inner.kind,
    put: async (c, ref, bytes) => inner.put(c, checked(c, ref), bytes),
    get: async (c, ref) => inner.get(c, checked(c, ref)),
    remove: async (c, ref) => inner.remove(c, checked(c, ref)),
    putStream: async (c, ref, s) => inner.putStream(c, checked(c, ref), s),
    getStream: async (c, ref) => inner.getStream(c, checked(c, ref)),
    move: async (c, from, to) =>
      inner.move(c, checked(c, from), checked(c, to)),
    ...(inner.sign ? { sign: async (c: string, ref: string, ttl: number,
      size: number, at?: Date) => inner.sign!(c, checked(c, ref), ttl, size,
      at) } : {}),
  };
}
