// The rest of the linking side: unlink (which revokes the grant at
// TikTok where the application is known), the state of the account
// behind a link, and the capability records.
import type { MarketingConnection } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, type Ans } from "./api";
import type { TtCtx } from "./ctx";
import { ADS_PLATFORM, openAds } from "./ads-link";
import { capabilityRecords } from "./pages";
import {
  appOf, forgetSecret, missingOf, nowMs, openRaw, openSession,
} from "./session";

type Rest = Pick<MarketingConnector, "unlink" | "accountState"
  | "capabilities">;
type Keep = (client: string, rec: unknown, version?: number) =>
Promise<any>;

/** Revokes the access token at TikTok. A token TikTok already calls
 * invalid counts as revoked; any other refusal is said. */
async function revoke(ctx: TtCtx, client: string, token: string):
  Ans<{ revoked: boolean }> {
  const app = await appOf(ctx);
  if (!app.ok) return marketingOk({ revoked: false });
  const r = await send(ctx, { client }, "", { method: "POST",
    path: "/v2/oauth/revoke/", form: { client_key: app.key,
      client_secret: app.secret, token } }, [app.secret, token]);
  if (r.ok) return marketingOk({ revoked: true });
  return r.code === "token-lapsed" ? marketingOk({ revoked: true }) : r;
}

async function adsState(ctx: TtCtx, client: string) {
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const at = await nowMs(ctx);
  return marketingOk({ state: { client, platform: "tiktok-ads" as const,
    paymentMethodPresent: false, restricted: false,
    checkedAt: new Date(at ?? 0).toISOString() } });
}

export function tiktokRest(ctx: TtCtx, keep: Keep): Rest {
  return {
    unlink: async (_cap, client, platform) => {
      if (platform !== "tiktok" && platform !== ADS_PLATFORM) {
        return marketingRefuse("invalid-input", "platform");
      }
      const c = await ctx.o.store.get(client, "connection", platform);
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const { secretRef, lapsesOn: _l, ...rest } = c.record;
      // The advertising token is forgotten, not revoked: the content
      // revocation address does not take it.
      const o = platform === "tiktok" ? await openRaw(ctx, client)
        : undefined;
      let revoked = false;
      if (o?.ok) {
        const r = await revoke(ctx, client, o.session.access);
        if (!r.ok) return r;
        revoked = r.revoked;
      }
      // Forget first: a failure leaves the link as it was, to retry.
      const gone = await forgetSecret(ctx, client, secretRef);
      if (!gone.ok) return gone;
      const at = await nowMs(ctx);
      const rec = { ...rest, state: "revoked" as const,
        updatedAt: new Date(at ?? 0).toISOString() } as MarketingConnection;
      const out = await keep(client, rec, c.version);
      return out.ok ? { ...out, revokedAtTikTok: revoked } : out;
    },
    accountState: async (client, platform) => {
      if (platform === ADS_PLATFORM) return adsState(ctx, client);
      if (platform !== "tiktok") return marketingRefuse("invalid-input",
        "platform");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      const r = await send(ctx, { client }, o.session.access, {
        method: "GET", path: "/v2/user/info/",
        query: { fields: "open_id" } });
      if (!r.ok) return r;
      const at = await nowMs(ctx);
      // TikTok's pages give no payment method for a creator account:
      // false here means none was read.
      return marketingOk({ state: { client, platform,
        paymentMethodPresent: false,
        restricted: missingOf(o.session).length > 0,
        checkedAt: new Date(at ?? 0).toISOString() } });
    },
    capabilities: async (_client, platform) => marketingOk({
      capabilities: platform === "tiktok" ? capabilityRecords() : [] }),
  };
}
