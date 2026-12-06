// Secrets: tokens and keys, sealed for a client and a purpose. The
// only way out is `open`, and only for a holder of the adapter
// capability that covers the purpose. Nothing lists a secret, and no
// message, log line or JSON form of any object carries a value.
import type { MarketingAdapterCapability } from "./capability";
import type { MarketingAnswer } from "./common";

/** Why Secrets refused. */
export type MarketingSecretsCode =
  | "invalid-input" // purpose or value not accepted
  | "not-found" // no such secret (or it was forgotten)
  | "client-mismatch" // the secret belongs to another client
  | "not-permitted"; // the caller lacks the capability for the purpose

type R<T extends object> = Promise<MarketingAnswer<T, MarketingSecretsCode>>;

/** Sealed secrets, write-only for everyone but an adapter. */
export interface MarketingSecrets {
  /** Seals a value; returns only the secret reference. The purpose
   * is a short slug such as `platform-token`. */
  seal(client: string, input: { purpose: string; value: string }):
  R<{ ref: string }>;
  /** Opens a secret for an adapter whose capability covers it. */
  open(
    client: string, ref: string, cap: MarketingAdapterCapability,
  ): R<{ value: string }>;
  /** Forgets a secret for good, for an adapter whose capability
   * covers it. */
  forget(
    client: string, ref: string, cap: MarketingAdapterCapability,
  ): R<object>;
}
