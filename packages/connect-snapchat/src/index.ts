// Snapchat's connector: link a client's own Public Profile by
// Snapchat's sign-in, publish Spotlights, Stories and Saved Stories,
// and read the profile's figures. Everything the pages read on
// 2026-12-07 do not show (comments, replies, campaigns, boosts...) is
// refused `operation-not-offered`, except `createCampaign`: a paused
// campaign with its ad squads (`ads-write.ts`).
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { withTimeout, fetchHttp } from "./http";
import type { SnapCtx, SnapchatOptions } from "./ctx";
import { memoryLedger } from "./ledger";
import { snapLinks } from "./link";
import { snapReads } from "./read";
import { createSnapchatAdSpend } from "./ads-read";
import { snapAds } from "./ads-write";
import { snapchatReadSpend } from "./spend-join";
import { snapSignIn } from "./signin";
import { snapWrites } from "./write";

export type { SnapchatOptions, FileCheck } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { SnapLedger } from "./ledger";

const WHY: Record<string, string> = {
  listConversations: "no page read shows a way to list comments",
  reply: "no page read shows a way to answer a comment",
  moderate: "no page read shows a way to hide or report a comment",
};
const NOT_OFFERED = "this connector does not offer it in this release";

/** Makes the connector and the sign-in. */
export function createSnapchatConnector(o: SnapchatOptions): {
  connector: MarketingConnector; signIn: ReturnType<typeof snapSignIn>;
} {
  const ctx: SnapCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered",
        `${name}: ${WHY[name] ?? NOT_OFFERED}`);
  };
  const offered = ["publish", "removePost", "createCampaign"];
  const others = ["readInvoices", "handleCallback",
    "listConversations", ...MARKETING_WRITING_METHODS]
    .filter((n) => !offered.includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...snapLinks(ctx), ...snapReads(ctx),
  ...snapWrites(ctx), ...snapAds(ctx),
    readSpend: snapchatReadSpend(createSnapchatAdSpend(o)) };
  return { signIn: snapSignIn(ctx), connector: marketingGuard(
    port as unknown as MarketingConnector, "invalid-input") };
}
export { capabilityRecords } from "./pages";
export { createSnapchatAdSpend, type AdSpendInput } from "./ads-read";
