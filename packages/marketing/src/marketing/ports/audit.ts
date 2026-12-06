// Audit: an append-only trail for each client. Every entry carries
// the hash of the one before it. No method changes or removes one.
import { createHash } from "node:crypto";
import type { MarketingAuditEntry } from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Audit refused. */
export type MarketingAuditCode = "invalid-entry" | "client-mismatch";

type R<T extends object> =
  Promise<MarketingAnswer<T, MarketingAuditCode>>;

/** What a caller says; the trail adds the client, the sequence and
 * the hashes. Nothing else is taken from the input. An idempotency
 * key, unique for each client, makes a second append with it add
 * nothing and answer the first entry. */
export type MarketingAuditInput = Pick<
  MarketingAuditEntry, "who" | "at" | "kind" | "refersTo">
  & { idempotencyKey?: string };

/** The state of a trail: sound, or the first entry that breaks it. */
export type MarketingAuditVerdict =
  | { intact: true; entries: number }
  | { intact: false; firstBroken: number };

/** Append-only audit. */
export interface MarketingAudit {
  /** Appends one entry to a client's trail. */
  append(client: string, input: MarketingAuditInput):
  R<{ entry: MarketingAuditEntry; duplicate: boolean }>;
  /** Reads a client's trail in order. */
  list(client: string): R<{ entries: MarketingAuditEntry[] }>;
  /** Checks every link; says which entry is the first one broken. */
  verify(client: string): R<{ verdict: MarketingAuditVerdict }>;
}

/** The hash of an entry: every field but its own hash. */
export function marketingAuditHash(
  e: Omit<MarketingAuditEntry, "hash">,
): string {
  const body = JSON.stringify([
    e.client, e.seq, e.who, e.at, e.kind, e.refersTo, e.previousHash,
  ]);
  return createHash("sha256").update(body).digest("hex");
}

/** Walks a trail and says whether it is whole. Shared by every form,
 * so one meaning of "intact" holds for all of them. */
export function marketingAuditCheck(
  entries: readonly MarketingAuditEntry[],
  root: string,
): MarketingAuditVerdict {
  let previous = root;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i] as MarketingAuditEntry;
    const { hash, ...rest } = e;
    const sound = e.seq === i + 1 && e.previousHash === previous
      && marketingAuditHash(rest) === hash;
    if (!sound) return { intact: false, firstBroken: i + 1 };
    previous = hash;
  }
  return { intact: true, entries: entries.length };
}
