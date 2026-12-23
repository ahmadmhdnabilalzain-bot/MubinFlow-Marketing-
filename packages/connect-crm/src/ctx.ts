// What the host gives the CRM connector, and what it holds while it
// runs. One connector serves three providers; each has its own key.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { HeldStore } from "./held";
import type { CrmLedger } from "./ledger";
import type { Seen } from "./screen";

export type Provider = "hubspot" | "zoho" | "klaviyo";
export const DEFAULT_PURPOSE = "platform-token";

/** The names of the properties a lead's source and consent basis go
 * into. They are the client's own custom fields: the provider's pages
 * give none for them, so the host names them and the client creates
 * them. Defaults are ours. */
export type LeadFields = {
  source: string; sourceDetail: string; basis: string;
  consentAt: string; consentHow: string; basisNote: string;
};
export const HUBSPOT_FIELDS: LeadFields = { source: "mf_lead_source",
  sourceDetail: "mf_lead_source_detail", basis: "mf_consent_basis",
  consentAt: "mf_consent_given_at", consentHow: "mf_consent_how",
  basisNote: "mf_consent_note" };
export const ZOHO_FIELDS: LeadFields = { source: "MF_Lead_Source",
  sourceDetail: "MF_Source_Detail", basis: "MF_Consent_Basis",
  consentAt: "MF_Consent_Given_At", consentHow: "MF_Consent_How",
  basisNote: "MF_Consent_Note" };

export type CrmOptions = {
  secrets: MarketingSecrets;
  /** Covers `purpose` (default `platform-token`). */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The reference of the client's key for a provider in Secrets;
   * none means the client has no key sealed for it. */
  keyRef: (client: string, provider: Provider) => string | undefined;
  purpose?: string;
  /** Zoho's `api_domain` from the client's token answer, such as
   * `https://www.zohoapis.eu`. Zoho has one per data centre. Only an
   * https `www.zohoapis.*` host is used. Default `.com`. */
  zohoApiDomain?: string;
  hubspotFields?: Partial<LeadFields>;
  zohoFields?: Partial<LeadFields>;
  http?: Http; timeoutMs?: number; maxBytes?: number;
  /** What each key has done; memory if unset (a restart forgets). */
  ledger?: CrmLedger;
  /** Where flagged leads wait for the client; memory if unset. */
  held?: HeldStore;
  /** Earlier sightings for the repeat check; memory if unset. */
  seen?: Seen;
  /** Wait after a 429, ours: used when the provider names none. */
  waitMs?: number;
  /** Most pages followed in one read; 20 if unset. */
  maxPages?: number;
};

export type CrmCtx = {
  o: CrmOptions; http: Http; ledger: CrmLedger;
  /** The instant (ms) calls may resume, by client and provider. */
  blocked: Map<string, number>;
  /** Every secret seen, so none can appear in a message. */
  known: Set<string>;
  flying: Map<string, Promise<unknown>>;
  held: HeldStore; seen: Seen;
  /** Zoho access tokens in use, by client: when each ends (ms) and the
   * sealed grant it came from. */
  zoho: Map<string, { access: string; until: number; grant: string }>;
  /** A renewal Zoho refused: the same grant is not sent again until
   * this time, so a dead grant is not tried on every call. */
  zohoRefused: Map<string, { grant: string; until: number;
    why: string }>;
};
