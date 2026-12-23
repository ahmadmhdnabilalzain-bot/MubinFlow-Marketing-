// The rest of the linking side: unlink, the state of the account
// behind a link, and the capability records.
import type { MarketingConnection } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send } from "./call";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import { channelOf, missingFor } from "./discover";
import { capabilityRecords } from "./pages";
import {
  authed, forgetSecret, nowIso, openSession,
} from "./session";

type Rest = Pick<MarketingConnector, "unlink" | "accountState"
  | "capabilities">;
type Keep = (client: string, rec: unknown, version?: number) =>
Promise<any>;

/** Unlink: the grant is revoked at Google first (the auth page; the
 * developer policies ask for it at once), then the sealed credential
 * is forgotten. A grant already lapsed has nothing to revoke. */
export function youtubeRest(ctx: YtCtx, keep: Keep): Rest {
  return {
    unlink: async (_cap, client) => {
      const c = await ctx.o.store.get(client, "connection", PLATFORM);
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const { secretRef, lapsesOn: _l, ...rest } = c.record;
      const o = await openSession(ctx, client);
      if (o.ok) {
        const r = await send(ctx, { client, platform: PLATFORM }, "", {
          method: "POST", url: HOST.revoke, form: {
            token: o.session.refresh ?? o.session.access } },
        [o.session.access, o.session.refresh ?? ""]);
        // Google no longer knowing the token means nothing to revoke.
        if (!r.ok && !r.message.includes("invalid_token")) return r;
      }
      // Forget first: a failure leaves the link as it was, to retry.
      const gone = await forgetSecret(ctx, client, secretRef);
      if (!gone.ok) return gone;
      const rec = { ...rest, state: "revoked" as const,
        updatedAt: await nowIso(ctx) } as MarketingConnection;
      return keep(client, rec, c.version);
    },
    accountState: async (client, platform) => {
      if (platform !== PLATFORM) return marketingRefuse("invalid-input",
        "platform");
      const r = await authed(ctx, client, (t, s) =>
        channelOf(ctx, client, t, s.channel));
      if (!r.ok) return r;
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      // YouTube's pages give no payment method for a channel: false
      // here means none was read.
      return marketingOk({ state: { client, platform,
        paymentMethodPresent: false,
        restricted: missingFor(o.session.scope).length > 0,
        checkedAt: await nowIso(ctx) } });
    },
    capabilities: async (_client, platform) => marketingOk({
      capabilities: platform === PLATFORM ? capabilityRecords() : [] }),
  };
}
