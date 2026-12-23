// X's connector: link a client's own account by X's sign-in, publish
// words, pictures, a GIF or a film, remove a post, read the account's
// and each post's figures, list and answer replies and hide them.
// Campaigns (made paused, lowered, switched on, paused) are offered; boosts,
// spend, invoices and call-backs are
// refused `operation-not-offered`. Pages read 2026-12-07 (`pages.ts`).
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { xAds, type XAdsOptions } from "./ads-write";
import type { XCtx, XOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { xLinks } from "./link";
import { memoryLedger } from "./ledger";
import { xReads } from "./read";
import { xSignIn } from "./signin";
import { xWrites } from "./write";

export type { XOptions, FileCheck } from "./ctx";
export type { XAdsOptions } from "./ads-write";
export type { XAdsCreds } from "./ads-sign";
export { oauth as xAdsSignature } from "./ads-sign";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";

/** Makes the connector and the server's half of the sign-in. */
export function createXConnector(o: XOptions & XAdsOptions): {
  connector: MarketingConnector; signIn: ReturnType<typeof xSignIn>;
} {
  const ctx: XCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) =>
    (MARKETING_WRITING_METHODS as readonly string[]).includes(name)
      && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: this `
        + "connector does not offer it in this release");
  const offered = ["publish", "removePost", "reply", "moderate",
    "listConversations", "createCampaign", "updateCampaign", "activate",
    "pause", "raiseTotal", "setAccountLimit", "createAudience"];
  const others = ["readSpend", "readInvoices", "handleCallback",
    ...MARKETING_WRITING_METHODS].filter((n) => !offered.includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...xLinks(ctx), ...xReads(ctx), ...xWrites(ctx),
    ...xAds(ctx) };
  return { signIn: xSignIn(ctx), connector: marketingGuard(
    port as unknown as MarketingConnector, "invalid-input") };
}
export { capabilityRecords } from "./pages";
