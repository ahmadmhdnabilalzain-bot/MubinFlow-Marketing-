// The CRM connector: reads a client's contacts and deals from HubSpot
// or Zoho CRM, writes a lead into either with its source and the basis
// it is held on (once per idempotency key), and reads a client's
// Klaviyo lists and flows. Every answer is `ok` or a refusal with a
// code (`src/call.ts`); the provider's words are data. Keys come from
// Secrets, one call at a time. See README.
import { marketingGuard } from "@payroll/marketing/marketing";
import { DEFAULT_PURPOSE, type CrmCtx, type CrmOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { memoryHeld } from "./held";
import { memoryLedger } from "./ledger";
import { readContacts, readDeals, readFlows, readLists } from "./read";
import { memorySeen } from "./screen";
import { heldLeads, releaseLead, screenLead } from "./intake";
import { writeLead } from "./write";

export type { CrmOptions, LeadFields, Provider } from "./ctx";
export { HUBSPOT_FIELDS, ZOHO_FIELDS } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { CrmLedger, Entry } from "./ledger";
export { memoryLedger } from "./ledger";
export type { Code } from "./call";
export { BASES, LeadInput, SOURCES } from "./lead";
export { KLAVIYO_REVISION } from "./klaviyo";
export type { HeldLead, HeldStore } from "./held";
export { memoryHeld } from "./held";
export type { Seen, Verdict } from "./screen";
export { HOLD_AT, memorySeen } from "./screen";

/** The port: what the product asks of a CRM. */
export type CrmConnector = ReturnType<typeof createCrmConnector>;

export function createCrmConnector(o: CrmOptions) {
  const ctx: CrmCtx = { o: { purpose: DEFAULT_PURPOSE, ...o },
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    ledger: o.ledger ?? memoryLedger(), blocked: new Map(),
    known: new Set(), flying: new Map(), zoho: new Map(),
    zohoRefused: new Map(),
    held: o.held ?? memoryHeld(), seen: o.seen ?? memorySeen() };
  return marketingGuard({
    /** Score a lead first; a flagged one is held, not written. */
    screenLead: (client: string, input: unknown) =>
      screenLead(ctx, client, input),
    /** The leads held for a client, with their reasons. */
    heldLeads: (client: string) => heldLeads(ctx, client),
    /** The client decides: a held lead is written (worker, key). */
    releaseLead: (cap: unknown, client: string, id: string) =>
      releaseLead(ctx, cap, client, id),
    /** Write: the worker capability, a key, the basis, then one call. */
    writeLead: (cap: unknown, client: string, input: unknown) =>
      writeLead(ctx, cap, client, input),
    /** Reads: HubSpot or Zoho `{ provider, cursor? }`. */
    readContacts: (client: string, input: object) =>
      readContacts(ctx, client, input),
    readDeals: (client: string, input: object) =>
      readDeals(ctx, client, input),
    /** Reads: Klaviyo `{ cursor? }`. */
    readLists: (client: string, input: object) =>
      readLists(ctx, client, input),
    readFlows: (client: string, input: object) =>
      readFlows(ctx, client, input),
  }, "invalid-input");
}
