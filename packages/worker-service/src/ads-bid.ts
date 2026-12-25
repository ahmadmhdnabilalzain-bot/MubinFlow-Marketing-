// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made.
import type { AdsPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

export async function setBids(r: AdsRun, plan: AdsPlan): Promise<void> {
  for (const line of plan.platforms) {
    if (!BIDS_BY_CLICK.includes(line.platform) || line.bid) continue;
    if (!r.p.bid) throw new Error("no ads specialist is joined to set "
      + "the click cap");
    const said = await r.p.bid(r.client, r.order, line);
    if (!(said.aed > 0) || said.aed > line.dailyAed || !said.why.trim()) {
      throw new Error("the click cap the ads specialist gave cannot be "
        + "used: it needs a figure within the daily budget and a reason");
    }
    line.bid = { aed: said.aed, why: said.why.trim() };
  }
}
