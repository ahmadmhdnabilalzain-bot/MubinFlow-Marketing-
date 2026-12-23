// Words an action sends to its page in the address are signed, so the
// page never shows words that anybody else put there. The key lives as
// long as the process; after a restart the words are simply left out.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const slot = globalThis as unknown as { __mubinWords?: Buffer };
const key = () => slot.__mubinWords ??= randomBytes(32);

export const signWords = (words: string) =>
  createHmac("sha256", key()).update(words).digest("base64url");

/** The words when the signature is theirs, else nothing. */
export function signedWords(words: string, sig: string): string {
  const a = Buffer.from(sig), b = Buffer.from(signWords(words));
  return a.length === b.length && timingSafeEqual(a, b) ? words : "";
}
