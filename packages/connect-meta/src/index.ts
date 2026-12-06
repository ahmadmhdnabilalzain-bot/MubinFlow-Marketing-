// Meta's connector, reading side: Instagram and Facebook figures for a
// client, and public figures for Instagram through the client's own
// grant. Every writing operation is refused `operation-not-offered`.
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import {
  GRAPH_VERSION, type MetaCtx, type MetaOptions,
} from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { metaLinks } from "./link";
import { metaPublicFigures } from "./public";
import { metaReads } from "./read";
import type { MarketingPublicFigures } from "./shape";

export type { MetaOptions } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export * from "./shape";

const NOT_OFFERED = "this connector reads only, in this release";

/** Makes the connector and the public figures adapter. */
export function createMetaConnector(o: MetaOptions): {
  connector: MarketingConnector; publicFigures: MarketingPublicFigures;
} {
  const ctx: MetaCtx = { o, version: o.version ?? GRAPH_VERSION,
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    blocked: new Map(), known: new Set(), slow: false };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: ${NOT_OFFERED}`);
  };
  const others = ["readSpend", "readInvoices", "listConversations",
    "handleCallback", ...MARKETING_WRITING_METHODS];
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...metaLinks(ctx), ...metaReads(ctx) };
  return { connector: marketingGuard(port as unknown as MarketingConnector,
    "invalid-input"), publicFigures: marketingGuard(
    metaPublicFigures(ctx), "invalid-input") };
}
