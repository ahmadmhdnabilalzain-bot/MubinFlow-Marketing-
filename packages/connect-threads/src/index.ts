// Threads' connector: link a client's own account by its access
// token, publish words, pictures, a carousel or a film (held until
// the post's `dueAt`), and remove a post. Everything else is refused
// `operation-not-offered`. Pages read 2026-12-10 (`pages.ts`).
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { ThreadsCtx, ThreadsOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { threadsLinks } from "./link";
import { memoryLedger } from "./ledger";
import { threadsWrites } from "./write";
import { threadsReads } from "./read";

export type { ThreadsOptions, FileCheck } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export { capabilityRecords } from "./pages";

/** Makes the connector. */
export function createThreadsConnector(o: ThreadsOptions):
  { connector: MarketingConnector } {
  const ctx: ThreadsCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) =>
    (MARKETING_WRITING_METHODS as readonly string[]).includes(name)
      && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: this `
        + "connector does not offer it in this release");
  const offered = ["publish", "removePost", "read", "readResults"];
  const others = ["read", "readResults", "readSpend", "readInvoices",
    "handleCallback", "reply", "moderate", "listConversations",
    ...MARKETING_WRITING_METHODS].filter((n) => !offered.includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...threadsLinks(ctx), ...threadsWrites(ctx),
  ...threadsReads(ctx) };
  return { connector: marketingGuard(
    port as unknown as MarketingConnector, "invalid-input") };
}
