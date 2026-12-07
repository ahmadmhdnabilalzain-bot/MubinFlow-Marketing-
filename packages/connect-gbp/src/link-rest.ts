// The state of the account behind a link, and the capability records.
import {
  marketingOk, marketingRefuse, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { accessFor } from "./oauth";
import { PLATFORM, type GbpCtx } from "./ctx";
import { stamp } from "./link";
import { capabilityRecords } from "./pages";
import { openSession } from "./session";

type Rest = Pick<MarketingConnector, "accountState" | "capabilities">;

export function gbpRest(ctx: GbpCtx): Rest {
  return {
    accountState: async (client, platform) => {
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      if (platform !== PLATFORM) return marketingRefuse("invalid-input",
        "platform");
      const t = await accessFor(ctx, client, o.session.refresh);
      if (!t.ok) return t;
      // Google's pages give no payment method for a profile: false here
      // means none was read.
      return marketingOk({ state: { client, platform,
        paymentMethodPresent: false, restricted: false,
        checkedAt: await stamp(ctx) } });
    },
    capabilities: async (_client, platform) => marketingOk({
      capabilities: platform === PLATFORM ? capabilityRecords() : [] }),
  };
}
