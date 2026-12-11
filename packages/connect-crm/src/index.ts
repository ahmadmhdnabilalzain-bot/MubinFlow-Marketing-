// The CRM connector: reads a client's contacts and deals from HubSpot
// or Zoho CRM, writes a lead into either with its source and the basis
// it is held on (once per idempotency key), and reads a client's
// Klaviyo lists and flows. Every answer is `ok` or a refusal with a
// code (`src/call.ts`); the provider's words are data. Keys come from
// Secrets, one call at a time. See README.
import { marketingGuard } from "@payroll/marketing/marketing";
import { DEFAULT_PURPOSE, type CrmCtx, type CrmOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { readContacts, readDeals, readFlows, readLists } from "./read";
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

/** The port: what the product asks of a CRM. */
export type CrmConnector = ReturnType<typeof createCrmConnector>;

export function createCrmConnector(o: CrmOptions) {
  const ctx: CrmCtx = { o: { purpose: DEFAULT_PURPOSE, ...o },
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    ledger: o.ledger ?? memoryLedger(), blocked: new Map(),
    known: new Set(), flying: new Map() };
  return marketingGuard({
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
