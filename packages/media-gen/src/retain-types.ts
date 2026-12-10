// What retention after delivery takes and gives. No key, no prompt and
// no one's name is held in a record; a record sits beside the file it
// describes, as the made-content record does.

/** One copy of a delivered file, checked against what the provider
 * made: both are SHA-256 hex digests of the bytes. */
export type Copy = { ref: string; providerHash: string; storedHash: string };

/** One finished provider request whose copy may be deleted. */
export type Delivered = {
  provider: string; requestId: string;
  piece: string; stepId: string;
  /** The provider's own `expires_at`, when it reported one. */
  providerExpiresAt?: string;
  /** Our copies, each verified; at least one. */
  copies: Copy[];
  /** Days our own store keeps the copies, as the host set them. */
  storeKeepDays: number;
};

/** What happened to the provider's copy. */
export type Outcome =
  | "deleted" | "already-gone" | "not-offered"
  | "still-running" | "try-later" | "failed" | "not-verified";

/** One thing that is still kept, where, and for how long. */
export type Kept = {
  what: "our-copy" | "provider-copy" | "billing-record";
  where: string;
  /** A date or a count of days, or the words the provider gives. */
  for: string;
};

/** The retention record, version 1. */
export type RetentionRecord = {
  record: "retention"; version: 1;
  provider: string; requestId: string; piece: string; stepId: string;
  outcome: Outcome; at: string; kept: Kept[]; note: string;
};

/** The one call a provider's deletion needs. It may throw: the run
 * turns that into data. */
export type Deleter = (requestId: string) => Promise<{
  status: number; detail?: string;
}>;

/** What a provider offers; read from its pages on the date given. */
export type Offer = {
  provider: string; readAt: string; source: string;
  /** True only when the pages name a delete call. */
  deletes: boolean;
  /** Seconds the provider keeps a finished request unless told
   * otherwise; absent when the pages state none. */
  defaultKeepSeconds?: number;
  /** What stays after a deletion, in the provider's words. */
  staysAfterDelete: string;
};
