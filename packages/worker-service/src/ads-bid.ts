// A platform that bids by the click is bought only at a cap the ads
// specialist set for this order, with its reason. No figure of ours
// stands in for it: without one, the plan is not made. The question is
// paid, so it is asked twice at most until somebody acts, and an answer
// is kept for as long as what it was asked about stands.
import { marketingEmptyWords } from "@payroll/contract";
import type { AdsPlan, AdsPlatformPlan } from "./ads-ports";
import type { AdsRun } from "./ads-core";
import { changeMark } from "./stops";

/** The platforms whose writer takes a click cap. */
export const BIDS_BY_CLICK: readonly string[] = ["youtube"];

export const ASKS = 2;

export async function setBids(r: AdsRun, plan: AdsPlan): Promise<void> {
  for (const line of plan.platforms) {
    if (!BIDS_BY_CLICK.includes(line.platform) || line.bid) continue;
    line.bid = await bidOf(r, line);
  }
}

/** The specialist's cap for one plan line; `note` is what was said
 * against the last one in round `round`, and asks for another. */
export async function bidOf(r: AdsRun, line: AdsPlatformPlan,
  note?: string, round = 0) {
  if (!r.p.bid) throw new Error("no ads specialist is joined to set "
    + "the click cap");
  const f = r.cfg.form;
  const key = JSON.stringify([line.dailyAed, f.goal, f.emirates,
    f.languages, ...(note ? [round, note] : [])]);
  const bids = r.s.bids ??= {};
  const slot = note ? `${line.platform}:again` : line.platform;
  const was = bids[slot]?.key === key ? bids[slot] : undefined;
  if (was?.said) return was.said;
  // a new build of ours, or a word from the client, opens it again
  const mark = await changeMark(r.e, r.client);
  const tries = was?.mark === mark ? was.tries : 0;
  if (tries >= ASKS) throw new Error("the ads specialist was asked "
    + `${ASKS} times and gave no click cap that can be used`);
  const asked = bids[slot] = { key, mark, tries: tries + 1 };
  const said = await r.p.bid(r.client, r.order, line, note);
  if (!(said.aed > 0) || said.aed > line.dailyAed
    || marketingEmptyWords(said.why)) {
    throw new Error("the click cap the ads specialist gave cannot be "
      + "used: it needs a figure within the daily budget and a reason");
  }
  const kept = { aed: said.aed, why: said.why.trim() };
  bids[slot] = { ...asked, said: kept };
  return kept;
}
