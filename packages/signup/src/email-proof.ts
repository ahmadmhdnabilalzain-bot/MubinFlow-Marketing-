// Proof that a person holds an e-mail address: a code sent to it and
// read back. The real provider sits behind this port in an adapter;
// `scriptedProof` is the one tests and the demo use. It sends nothing:
// it keeps the codes where a test can read them.
import { randomBytes, randomInt } from "node:crypto";
import { refuse, type R } from "./result";

export type ProofCode = "bad-email" | "unknown-proof" | "expired"
  | "wrong-code" | "too-many-tries";

export interface EmailProof {
  /** Sends a code to the address; answers a proof id. */
  start(email: string): Promise<R<{ proof: string }, ProofCode>>;
  /** Checks a code; answers the address it proved. */
  check(proof: string, code: string):
  Promise<R<{ email: string }, ProofCode>>;
}

const EMAIL = /^[^\s@]{1,64}@[^\s@.]+(\.[^\s@.]+)+$/;
export const normalEmail = (e: string) => e.trim().toLowerCase();
export const looksLikeEmail = (e: string) =>
  e.length <= 254 && EMAIL.test(e);

type Held = { email: string; code: string; at: number; tries: number };

/** A scripted provider: codes are 6 digits from a counter, valid for
 * `ttlMs`, with at most 5 tries each. `sent` is what a test reads. */
export function scriptedProof(now: () => number, ttlMs = 600_000) {
  const held = new Map<string, Held>();
  const sent: { email: string; code: string; proof: string }[] = [];
  const port: EmailProof = {
    async start(raw) {
      const email = normalEmail(raw);
      if (!looksLikeEmail(email)) {
        return refuse("bad-email", "That is not an e-mail address.");
      }
      const proof = `proof-${randomBytes(16).toString("base64url")}`;
      const code = String(randomInt(100_000, 1_000_000));
      held.set(proof, { email, code, at: now(), tries: 0 });
      sent.push({ email, code, proof });
      return { ok: true, proof };
    },
    async check(proof, code) {
      const h = held.get(proof);
      if (!h) return refuse("unknown-proof", "No such proof.");
      if (now() - h.at > ttlMs) return refuse("expired",
        "The code has expired. Ask for a new one.");
      if (h.tries >= 5) return refuse("too-many-tries",
        "Too many tries. Ask for a new code.");
      h.tries += 1;
      if (code.trim() !== h.code) return refuse("wrong-code",
        "That code is not right.");
      held.delete(proof);
      return { ok: true, email: h.email };
    },
  };
  return { port, sent };
}
