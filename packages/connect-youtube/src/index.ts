// YouTube's connector: link a channel by the client's own Google
// sign-in, publish films and Shorts with a cover and a time, read the
// channel's days and each video's figures, list and answer comments,
// hide a comment, and remove a video. Everything else is refused
// `operation-not-offered`.
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { YtCtx, YtOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { youtubeLinks } from "./link";
import { youtubeReads } from "./read";
import { youtubeSignIn } from "./signin";
import { youtubeWrites } from "./write";

export type { YtOptions, FileCheck } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { YtLedger } from "./ledger";
export { memoryLedger } from "./ledger";
export { estimatePublish } from "./quota";
export { ALLOWANCE, COST, NEEDS, PAGE, READ_ON, SCOPE } from "./pages";

const NOT_OFFERED = "this connector does not offer it in this release";

/** Makes the connector and the sign-in. */
export function createYoutubeConnector(o: YtOptions): {
  connector: MarketingConnector;
  signIn: ReturnType<typeof youtubeSignIn>;
} {
  const ctx: YtCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: ${NOT_OFFERED}`);
  };
  const offered = ["publish", "removePost", "reply", "moderate",
    "listConversations"];
  const others = ["readSpend", "readInvoices", "handleCallback",
    ...MARKETING_WRITING_METHODS].filter((n) => !offered.includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...youtubeLinks(ctx), ...youtubeReads(ctx),
  ...youtubeWrites(ctx) };
  return { signIn: youtubeSignIn(ctx),
    connector: marketingGuard(port as unknown as MarketingConnector,
      "invalid-input") };
}
export { capabilityRecords } from "./pages";
