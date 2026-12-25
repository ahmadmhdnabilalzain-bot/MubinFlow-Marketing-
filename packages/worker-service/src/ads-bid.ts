// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made. The question is
// paid, so it is asked twice at most until somebody acts, and an answer
// is kept for as long as what it was asked about stands.
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";
import { changeMark } from "./stops";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

const ASKS = 2;

export async function setBids(r: AdsRun, plan: AdsPlan): Promise<void> {
  for (const line of plan.platforms) {
    if (!BIDS_BY_CLICK.includes(line.platform) || line.bid) continue;
    line.bid = await bidOf(r, line);
  }
}

async function bidOf(r: AdsRun, line: AdsPlatformPlan) {
  if (!r.p.bid) throw new Error("no ads specialist is joined to set "
    + "the click cap");
  const f = r.cfg.form;
  const key = JSON.stringify([line.dailyAed, f.goal, f.emirates,
    f.languages]);
  const bids = r.s.bids ??= {};
  const was = bids[line.platform]?.key === key
    ? bids[line.platform] : undefined;
  if (was?.said) return was.said;
  // a new build of ours, or a word from the client, opens it again
  const mark = await changeMark(r.e, r.client);
  const tries = was?.mark === mark ? was.tries : 0;
  if (tries >= ASKS) throw new Error("the ads specialist was asked "
    + `${ASKS} times and gave no click cap that can be used`);
  const asked = bids[line.platform] = { key, mark, tries: tries + 1 };
  const said = await r.p.bid(r.client, r.order, line);
  if (!(said.aed > 0) || said.aed > line.dailyAed || !said.why.trim()) {
    throw new Error("the click cap the ads specialist gave cannot be "
      + "used: it needs a figure within the daily budget and a reason");
  }
  const kept = { aed: said.aed, why: said.why.trim() };
  bids[line.platform] = { ...asked, said: kept };
  return kept;
}
