// What the connector holds and what a caller gives it. Where the
// contract has no record for a contact, a consent or a send, the
// shapes here are this package's own (see README "For the contract").
import type {
  MarketingAdapterCapability, MarketingClock, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { WaLedger } from "./ledger";

export type WhatsAppOptions = {
  secrets: MarketingSecrets; clock: MarketingClock;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number; maxBytes?: number;
  version?: string;
  /** Where a client's account is; none means not connected. */
  account: (client: string) => Promise<WaAccount | undefined>;
  /** Acts-once memory; memory if unset (a restart forgets it). */
  ledger?: WaLedger;
  /** The app secret that signs call-backs, sealed under the purpose
   * `platform-app` for `holder`. */
  webhook?: { holder: string; secretRef: string;
    verifyToken: string; adapter: MarketingAdapterCapability };
  /** Words that withdraw consent when a person sends exactly one.
   * None if unset: Meta's pages name no stop word. */
  stopWords?: string[];
};

/** Where one client's account is: the sealed token and the ids. */
export type WaAccount = {
  tokenRef: string; businessAccountId: string; phoneNumberId: string;
};

export type ConsentRecord = {
  channel: "whatsapp";
  /** What was agreed: wording or its version, naming the business. */
  what: string;
  purpose: "marketing" | "utility";
  /** When it was given (ISO 8601). */
  givenAt: string;
  how: "website" | "sms" | "ivr" | "in-person" | "paper" | "other";
  /** Where the proof is kept (a form, a CRM entry). */
  source: string;
  withdrawnAt?: string;
};

export type Recipient = {
  /** Digits with an optional leading `+`. */
  phone: string; consent?: ConsentRecord;
  /** Values for the template, in order (or by name). */
  params?: Record<string, string> | string[];
};

export type Rules = {
  /** Local hours a marketing send may happen, e.g. "09:00".."18:00";
   * `utcOffsetMinutes` is Gulf time (240) if unset. */
  hours?: { from: string; to: string; utcOffsetMinutes?: number };
  /** Most marketing sends to one person in a rolling 7 days. */
  weeklyCap?: number;
};

export type SendInput = {
  idempotencyKey: string;
  /** Where the list came from; a list with none is refused whole. */
  listSource: { kind: "own-collected" | "bought"; description: string };
  template: { name: string; language: string };
  recipients: Recipient[]; rules?: Rules;
};

/** A withdrawal read back: the caller stores it. */
export type Withdrawal = {
  channel: "whatsapp"; purpose: "marketing" | "all";
  phone: string; at: string;
  how: "user-setting" | "stop-word" | "delivery-refusal";
};

export type LeftOut = {
  phone: string; why: "no-consent" | "withdrawn" | "wrong-purpose"
    | "weekly-cap" | "invalid-number" | "duplicate" | "stopped-since";
};

/** The defaults the UAE pack gives; where it is silent, none. */
export const UAE_DEFAULTS = {
  hours: { from: "09:00", to: "18:00", utcOffsetMinutes: 240 },
  weeklyCap: 2,
} as const;
