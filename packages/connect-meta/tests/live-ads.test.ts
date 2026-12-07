// The live paid proof: reads the account's limit, reads seven days of
// spend, then pauses everything running (which changes the account), so
// it runs only when MARKETING_META_ADS_LIVE=1, on the owner's word.
// Needs MARKETING_META_TOKEN (a user token with ads_management and
// ads_read), MARKETING_META_AD_ACCOUNT (`act_...`) and
// MARKETING_META_OUT (a folder outside the repository).
import {
  mkdirSync, realpathSync, writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createMetaConnector } from "../src";
import { outside } from "./outside";

const live = process.env.MARKETING_META_ADS_LIVE === "1";
const CLIENT = "demo-bakery";

describe.skipIf(!live)("live: Meta paid side", () => {
  it("reads the limit and spend, then pauses what runs",
    async () => {
      const env = process.env;
      const need = [env.MARKETING_META_TOKEN, env.MARKETING_META_AD_ACCOUNT,
        env.MARKETING_META_OUT];
      expect(need.every(Boolean)).toBe(true);
      mkdirSync(resolve(env.MARKETING_META_OUT!), { recursive: true });
      const out = realpathSync(resolve(env.MARKETING_META_OUT!));
      expect(outside(realpathSync(resolve(__dirname, "../../..")), out))
        .toBe(true);
      const host = marketingMemoryHost();
      const m = createMetaConnector({ store: host.ports.store,
        secrets: host.ports.secrets, adapter: host.capabilities.adapter,
        clock: host.ports.clock });
      const w = host.capabilities.worker;
      const l: any = await m.connector.link(host.capabilities.link, CLIENT,
        { platform: "facebook", wayIn: "operator-app", credential:
          env.MARKETING_META_TOKEN!, accountLabelData: "live ads proof",
          consents: [] } as never);
      expect(l.ok).toBe(true);
      const u: any = await m.ads.useAccount(w, CLIENT,
        { adAccount: env.MARKETING_META_AD_ACCOUNT });
      const lim: any = await m.ads.readLimit(CLIENT);
      const day = new Date().toISOString().slice(0, 10);
      const sp: any = await m.connector.readSpend(CLIENT, { platform:
        "meta-ads", from: new Date(Date.now() - 6 * 86_400_000)
          .toISOString().slice(0, 10), to: day });
      const stop: any = await m.ads.stopAll(w, CLIENT,
        { idempotencyKey: "live-ads-proof-stop" });
      writeFileSync(resolve(out, "ads.json"), JSON.stringify({
        use: u.ok, limit: lim.account, spend: sp.ok,
        stopped: stop.paused?.length, message: [u, sp, stop]
          .map((x) => x.message) }), { mode: 0o600 });
      expect([u.ok, lim.ok, sp.ok, stop.ok]).toEqual([true, true, true,
        true]);
    }, 300_000);
});
