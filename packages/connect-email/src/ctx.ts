// What the host gives the connector, and what it holds while it runs.
import type { MarketingAdapterCapability } from "@payroll/marketing/capability";
import type { MarketingClock } from "@payroll/marketing/clock";
import type { MarketingSecrets } from "@payroll/marketing/secrets";
import type { Http } from "./http";
import type { EmailLedger } from "./ledger";

/** Reads TXT records; the host gives one (DNS over HTTPS or a
 * resolver). Without it DMARC cannot be judged. */
export type DnsTxt = (name: string) => Promise<string[]>;

export type EmailOptions = {
  secrets: MarketingSecrets;
  /** Covers `purpose` (default `platform-token`). */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The reference of the client's Mailgun key in Secrets, chosen by
   * the host; none means the client has no key sealed. */
  keyRef: (client: string) => string | undefined;
  purpose?: string;
  /** Mailgun's region: `us` (default) or `eu`. */
  region?: "us" | "eu";
  http?: Http; timeoutMs?: number; maxBytes?: number;
  /** What each key has done; memory if unset (a restart forgets). */
  ledger?: EmailLedger;
  dns?: DnsTxt;
  /** How long calls wait after a 429, as ours is not Mailgun's:
   * its pages give no time. One minute if unset. */
  waitMs?: number;
  /** Most pages followed in one read; 20 if unset. */
  maxPages?: number;
};

export type EmailCtx = {
  o: EmailOptions; http: Http; ledger: EmailLedger;
  /** The instant (ms) calls may resume, by client. */
  blocked: Map<string, number>;
  /** Every secret seen, so none can appear in a message. */
  known: Set<string>;
  flying: Map<string, Promise<unknown>>;
};

export const HOSTS = { us: "https://api.mailgun.net",
  eu: "https://api.eu.mailgun.net" } as const;
export const DEFAULT_PURPOSE = "platform-token";
