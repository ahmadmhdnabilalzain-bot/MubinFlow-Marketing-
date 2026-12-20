// LinkedIn's connector for Company Pages: sign-in, publishing,
// results, comments, ad spend (`readSpend`) and a paused campaign
// (`createCampaign`, `ads-write.ts`). Audiences, boosts and limits,
// `readInvoices` and `handleCallback` refuse `operation-not-offered`.
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { LI_VERSION, type LiCtx, type LiOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { liLinks } from "./link";
import { memoryLedger } from "./ledger";
import { liReads } from "./read";
import { createLinkedInAdSpend } from "./ads-read";
import { liAds } from "./ads-write";
import { linkedinReadSpend } from "./spend-join";
import { liSignIn } from "./signin";
import { liWrites } from "./write";

export type { LiOptions, FileCheck } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";

const NOT_OFFERED = "this connector does not offer it in this release";

/** Makes the connector and the sign-in. */
export function createLinkedInConnector(o: LiOptions): {
  connector: MarketingConnector; signIn: ReturnType<typeof liSignIn>;
} {
  const ctx: LiCtx = { o, version: o.version ?? LI_VERSION,
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    blocked: new Map(), known: new Set(),
    ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: ${NOT_OFFERED}`);
  };
  const offered = ["publish", "removePost", "reply", "moderate",
    "listConversations", "createCampaign"];
  const others = ["readInvoices", "handleCallback",
    ...MARKETING_WRITING_METHODS].filter((n) => !offered.includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...liLinks(ctx), ...liReads(ctx),
  ...liWrites(ctx), ...liAds(ctx),
    readSpend: linkedinReadSpend(createLinkedInAdSpend(o)) };
  return { signIn: liSignIn(ctx), connector: marketingGuard(
    port as unknown as MarketingConnector, "invalid-input") };
}
export { capabilityRecords } from "./pages";
export { createLinkedInAdSpend, type AdSpendInput } from "./ads-read";
