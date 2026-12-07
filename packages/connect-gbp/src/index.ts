// Google Business Profile's connector: link a client's own profile by
// Google's sign-in, publish posts (standard, event, offer) and gallery
// photos and films, read the profile's figures, and answer reviews.
// Everything else is refused `operation-not-offered`.
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { type GbpCtx, type GbpOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { gbpLinks } from "./link";
import { gbpRest } from "./link-rest";
import { gbpReads } from "./read";
import { gbpSignIn } from "./signin";
import { gbpWrites } from "./write";

export type { GbpOptions, FileCheck } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";

const NOT_OFFERED = "this connector does not offer it in this release";

/** Makes the connector and the server's half of the sign-in. */
export function createGbpConnector(o: GbpOptions): {
  connector: MarketingConnector; signIn: ReturnType<typeof gbpSignIn>;
} {
  const ctx: GbpCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  access: new Map(), ledger: o.ledger ?? memoryLedger(),
  flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: ${NOT_OFFERED}`);
  };
  const offered = ["publish", "removePost", "reply", "listConversations"];
  const others = ["readSpend", "readInvoices", "handleCallback",
    ...MARKETING_WRITING_METHODS].filter((n) => !offered.includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...gbpLinks(ctx), ...gbpRest(ctx),
  ...gbpReads(ctx), ...gbpWrites(ctx) };
  return { signIn: gbpSignIn(ctx), connector: marketingGuard(
    port as unknown as MarketingConnector, "invalid-input") };
}
export { capabilityRecords } from "./pages";
