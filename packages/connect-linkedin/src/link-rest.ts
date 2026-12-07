// The rest of the linking side: unlink, the state of the account
// behind a link, and the capability records.
import type { MarketingConnection } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { LiCtx } from "./ctx";
import { capabilityRecords } from "./pages";
import { forgetSecret, openSession } from "./session";
import { missingOf } from "./discover";

type Rest = Pick<MarketingConnector, "unlink" | "accountState"
  | "capabilities">;
type Keep = (client: string, rec: unknown, version?: number) =>
Promise<any>;

async function now(ctx: LiCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** Unlink, accountState and capabilities. Unlinking forgets the
 * sealed credential here; it does not revoke the grant at LinkedIn,
 * which the member does in their own settings. */
export function liRest(ctx: LiCtx, keep: Keep): Rest {
  return {
    unlink: async (_cap, client, platform) => {
      const c = await ctx.o.store.get(client, "connection", platform);
      if (!c.ok) return marketingRefuse("not-linked", "no connection");
      const { secretRef, lapsesOn: _l, ...rest } = c.record;
      // Forget first: a failure leaves the link as it was, to retry.
      const gone = await forgetSecret(ctx, client, secretRef);
      if (!gone.ok) return gone;
      const rec = { ...rest, state: "revoked" as const,
        updatedAt: await now(ctx) } as MarketingConnection;
      return keep(client, rec, c.version);
    },
    accountState: async (client, platform) => {
      if (platform !== "linkedin") return marketingRefuse(
        "invalid-input", "platform");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      // LinkedIn's pages give no payment method for a Page: false
      // here means none was read. Scopes are known only when the
      // application's id and secret were held at the last check.
      return marketingOk({ state: { client, platform,
        paymentMethodPresent: false,
        restricted: missingOf(o.session.scopes).length > 0,
        checkedAt: await now(ctx) } });
    },
    capabilities: async (_client, platform) => marketingOk({
      capabilities: platform === "linkedin" ? capabilityRecords() : [] }),
  };
}
