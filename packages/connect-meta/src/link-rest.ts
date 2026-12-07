// The rest of the linking side: unlink, the state of the account
// behind a link, and the capability records.
import type { MarketingConnection } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { granted, missingFor } from "./discover";
import { capabilityRecords } from "./pages";
import { forgetSecret, openSession } from "./session";

type Rest = Pick<MarketingConnector, "unlink" | "accountState"
  | "capabilities">;
type Keep = (client: string, rec: unknown, version?: number) =>
Promise<any>;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const mine = (p: unknown): p is "instagram" | "facebook" =>
  p === "instagram" || p === "facebook";

async function now(ctx: MetaCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** Unlink, accountState and capabilities. Unlinking forgets the
 * sealed credential here; it does not revoke the grant at Meta, which
 * the client does in their own settings. */
export function metaRest(ctx: MetaCtx, keep: Keep): Rest {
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
      const out = await keep(client, rec, c.version);
      if (out.ok) {
        ctx.known.drop(client, platform);
        ctx.known.drop(client, "meta-ads");
      }
      return out;
    },
    accountState: async (client, platform) => {
      const o = await openSession(ctx, client, platform);
      if (!o.ok) return o;
      if (!mine(platform)) return bad("platform");
      const g = await granted(ctx, client, platform, o.session.user);
      if (!g.ok) return g;
      // Meta's pages give no payment method for a Page or an
      // Instagram account: false here means none was read.
      return marketingOk({ state: { client, platform,
        paymentMethodPresent: false,
        restricted: missingFor(platform, g.granted).length > 0,
        checkedAt: await now(ctx) } });
    },
    capabilities: async (_client, platform) => mine(platform)
      ? marketingOk({ capabilities: capabilityRecords(platform) })
      : marketingOk({ capabilities: [] }),
  };
}
