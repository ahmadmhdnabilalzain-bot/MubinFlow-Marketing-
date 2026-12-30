// `ad_build`: the PPC specialist builds a paid campaign of a signed
// paid-media plan, made paused, or asks to switch one on. Both go
// through the release rules, as `release_request` would: the build
// is the policy's class for building paused, the switch-on is the
// class that spends, with its amount; the worker carries them out,
// once, through the connector.
import type { MarketingAdBuildInput } from "@payroll/contract";
import { marketingAdsYes } from "./ads-yes";
import { PARTS_NOTICE, partsDoor, signedDoc } from "./toolhost-parts-gate";
import { marketingToolRelease } from "./toolhost-release";
import { marketingToolNo } from "./toolhost-types";
import type { MarketingToolAnswer, MarketingToolEnv }
  from "./toolhost-types";

/** `ad_build`. */
export async function marketingToolAd(env: MarketingToolEnv,
  i: MarketingAdBuildInput): Promise<MarketingToolAnswer> {
  const early = partsDoor(env, "ad_build", i.client);
  if (early) return early;
  const g = await signedDoc(env, i.plan);
  if ("no" in g) return g.no;
  const on = i.act === "switch-on";
  const money = await marketingAdsYes(env.ports.store, i.client,
    i.total, on ? i.campaign : undefined);
  if (money) {
    return marketingToolNo("action-refused",
      `${money.code}: ${money.message}`);
  }
  const r = await marketingToolRelease(env, { client: i.client,
    action: on ? "launch-or-unpause-campaign" : "build-campaign-paused",
    summary: on ? `Switch on campaign ${i.campaign} at a total of `
      + `${i.total} (plan ${i.plan.version})`
      : `Build campaign ${i.spec}, paused, at a total of ${i.total} `
      + `(plan ${i.plan.version})`,
    payload: on ? { type: "activate", campaign: i.campaign!,
      total: i.total } : { type: "campaign", spec: i.spec!,
      total: i.total },
    ...(on ? { amount: i.total } : {}),
    ...(i.standingRelease === undefined ? {}
      : { standingRelease: i.standingRelease }) });
  if (!r.ok) return r;
  return { ...r, output: { ...(r.output as object), tool: "ad_build",
    act: i.act, paused: !on, notice: PARTS_NOTICE } } as never;
}

