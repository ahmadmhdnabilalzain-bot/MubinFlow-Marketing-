// Meta's connector: Instagram and Facebook figures for a
// client, and public figures for Instagram through the client's own
// grant. Every writing operation is refused `operation-not-offered`.
import {
  marketingGuard, marketingHolds, marketingRefuse,
  type MarketingPublicFigures,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import {
  GRAPH_VERSION, type MetaCtx, type MetaOptions,
} from "./ctx";
import { adsExtras, adsResults, metaAds } from "./ads";
import { metaDm, type MetaDm } from "./dm-ops";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { Seen } from "./seen";
import { metaLinks } from "./link";
import { metaPublicFigures } from "./public";
import { metaReads } from "./read";
import { metaSignIn } from "./signin";
import { metaWrites } from "./write";

export type { MetaOptions } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export { memoryLedger, storeLedger } from "./ledger";
export type { Entry, MetaLedger } from "./ledger";
export { Seen } from "./seen";

const NOT_OFFERED = "this connector does not offer it in this release";

/** Makes the connector and the public figures adapter. */
export function createMetaConnector(o: MetaOptions): {
  connector: MarketingConnector; publicFigures: MarketingPublicFigures;
  signIn: ReturnType<typeof metaSignIn>;
  ads: ReturnType<typeof adsExtras>;
  dm: MetaDm;
} {
  const ctx: MetaCtx = { o, version: o.version ?? GRAPH_VERSION,
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    blocked: new Map(), known: new Seen(), slow: false,
    ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: ${NOT_OFFERED}`);
  };
  const offered = ["publish", "removePost", "reply", "moderate",
    "listConversations", "createCampaign", "updateCampaign", "activate",
    "pause", "setAccountLimit", "boost", "createAudience", "raiseTotal"];
  const others = ["handleCallback",
    ...MARKETING_WRITING_METHODS].filter((n) => !offered.includes(n));
  const reads = metaReads(ctx);
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...metaLinks(ctx), ...reads, ...metaWrites(ctx),
  ...metaAds(ctx), readResults: (c: string, i: { platform?: unknown }) =>
    i?.platform === "meta-ads" ? adsResults(ctx, c, i as never)
      : reads.readResults(c, i as never) };
  return { signIn: metaSignIn(ctx), ads: adsExtras(ctx), dm: metaDm(ctx),
    connector: marketingGuard(port as unknown as MarketingConnector,
    "invalid-input"), publicFigures: marketingGuard(
    metaPublicFigures(ctx), "invalid-input") };
}
export { capabilityRecords } from "./pages";
export { metaDm } from "./dm-ops";
export type { MetaDm } from "./dm-ops";
