// TikTok's connector: link by the platform's own sign-in, publish a
// film, a photo or several photos (directly, or as a draft in the
// creator's inbox), read the account's totals and each public
// video's figures, read ad spend (`readSpend`, for a link that holds
// ad reporting) and make a paused Smart+ campaign (`createCampaign`,
// see `ads-write.ts`). Everything else is refused
// `operation-not-offered`
// with the reason of `pages.ts`.
import {
  marketingGuard, marketingHolds, marketingRefuse,
  MARKETING_WRITING_METHODS, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { TtCtx, TikTokOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { tiktokLinks } from "./link";
import { NOT_OFFERED, WHY } from "./pages";
import { statusOf } from "./publish";
import { createTikTokAdSpend } from "./ads-read";
import { tiktokReadSpend } from "./spend-join";
import { tiktokReads } from "./read";
import { openSession } from "./session";
import { tiktokSignIn } from "./signin";
import { tiktokWrites } from "./write";
import { tiktokCampaigns } from "./ads-write";

export type { TikTokOptions, FileCheck } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export {
  exchangeBusinessCode, type BusinessExchange, type BusinessGrant,
} from "./signin-business";
export { capabilityRecords, PAGE, READ_ON } from "./pages";

/** Makes the connector and the sign-in. */
export function createTikTokConnector(o: TikTokOptions): {
  connector: MarketingConnector;
  signIn: ReturnType<typeof tiktokSignIn>;
  /** Looks at a post's status again, by the publish id the publish
   * gave: the way to settle a post that was still processing. */
  postStatus: (client: string, publishId: string) =>
  ReturnType<typeof statusOf>;
} {
  const ctx: TtCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  const refused = (name: string) => async (...a: unknown[]) => {
    const writes = (MARKETING_WRITING_METHODS as readonly string[])
      .includes(name);
    return writes && !marketingHolds(a[0], "worker")
      ? marketingRefuse("not-permitted", "the action worker alone writes")
      : marketingRefuse("operation-not-offered", `${name}: `
        + (WHY[name as keyof typeof WHY] ?? "not offered in this "
          + "release"));
  };
  const others = [...new Set([...NOT_OFFERED, "handleCallback",
    ...MARKETING_WRITING_METHODS])].filter((n) =>
    !["publish", "readSpend", "createCampaign"].includes(n));
  const port = { ...Object.fromEntries(others.map((n) =>
    [n, refused(n)])), ...tiktokLinks(ctx), ...tiktokReads(ctx),
  ...tiktokWrites(ctx), ...tiktokCampaigns(ctx),
    readSpend: tiktokReadSpend(ctx, createTikTokAdSpend(o)) };
  return { signIn: tiktokSignIn(ctx),
    connector: marketingGuard(port as unknown as MarketingConnector,
      "invalid-input"),
    postStatus: async (client, publishId) => {
      if (!/^[A-Za-z0-9_.~-]{1,64}$/.test(String(publishId))) {
        return marketingRefuse("invalid-input", "publish id");
      }
      const s = await openSession(ctx, client);
      return s.ok ? statusOf(ctx, client, s.session.access, publishId)
        : s;
    } };
}
export { createTikTokAdSpend, type AdSpendInput } from "./ads-read";
