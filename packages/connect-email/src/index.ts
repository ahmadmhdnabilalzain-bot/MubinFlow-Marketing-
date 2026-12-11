// The email connector: sends a client's marketing email through the
// client's own Mailgun account, only to people whose consent is on
// record, from a domain read back as verified, and reads back what
// happened. Mailgun sits behind this port; see README for why it was
// chosen and what a second provider would need.
import { marketingGuard } from "@payroll/marketing/marketing";
import { DEFAULT_PURPOSE, type EmailCtx, type EmailOptions } from "./ctx";
import { checkDomain } from "./domain";
import { readEvents } from "./events";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { send } from "./send";
import { readSuppressions } from "./suppress";

export type { EmailOptions, DnsTxt } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { EmailLedger, Entry } from "./ledger";
export { memoryLedger } from "./ledger";
export type { Code } from "./mailgun";
export type { Judgement, Part } from "./domain";
export type { EmailEvent } from "./events";
export type { Withdrawal } from "./suppress";
export { DEFAULT_HOURS, DEFAULT_WEEKLY_CAP } from "./hours";
export { SendInput } from "./send";

/** The port: what the product asks of an email provider. */
export type EmailConnector = ReturnType<typeof createEmailConnector>;

export function createEmailConnector(o: EmailOptions) {
  const ctx: EmailCtx = { o: { purpose: DEFAULT_PURPOSE, ...o },
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    ledger: o.ledger ?? memoryLedger(), blocked: new Map(),
    known: new Set(), flying: new Map() };
  return marketingGuard({
    /** Writes: the worker capability, a key, then the checks. */
    send: (cap: unknown, client: string, input: unknown) =>
      send(ctx, cap, client, input),
    /** Reads: the domain judged; the lists and events read back. */
    checkDomain: (client: string, input: { domain: unknown }) =>
      checkDomain(ctx, client, input),
    readSuppressions: (client: string, input: { domain: unknown }) =>
      readSuppressions(ctx, client, input),
    readEvents: (client: string, input: {
      domain: unknown; from: unknown; to: unknown }) =>
      readEvents(ctx, client, input),
  }, "invalid-input");
}

// Deliverability: pure judgements, no network, no sending.
export * from "./auth-dns";
export * from "./rates";
export { rampPlan } from "./ramp";
export type { Ramp, Day } from "./ramp";
export { parseReport, summarise } from "./dmarc-report";
export type { Report, Row, Summary } from "./dmarc-report";
